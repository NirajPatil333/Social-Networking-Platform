from fastapi import FastAPI , WebSocket, WebSocketDisconnect
from database import engine, Base
import models 
from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import User, Post, Comment, Like, Friendship, ActivityFeed
from schemas import UserCreate, UserResponse, PostCreate, CommentCreate, LikeCreate, FriendshipCreate, MessageCreate
from schemas import UserLogin
from security import get_password_hash, verify_password
from models import Message



app = FastAPI()

def create_activity(db, user_id , activity_type, description):
    activity = ActivityFeed(
        user_id= user_id,
        activity_type = activity_type,
        description = description
    )
    db.add(activity)
    db.commit()
    db.refresh(activity)

    return activity

class ConnectionManager:

    def __init__(self):
        self.active_connections = {}

    async def connect(self, websocket: WebSocket, user_id: int):
        await websocket.accept()
        self.active_connections[user_id] = websocket

    def disconnect(self, user_id: int):
        self.active_connections.pop(user_id, None)

    async def send_message(self, message: dict, receiver_id: int):
        if receiver_id in self.active_connections:
            websocket = self.active_connections[receiver_id]
            await websocket.send_json(message)
            return True

        return False


manager = ConnectionManager()


@app.websocket("/ws/{user_id}")
async def websocket_endpoint(websocket: WebSocket, user_id: int):

    await manager.connect(websocket, user_id)

    try:
        while True:
            data = await websocket.receive_json()

            receiver_id = data["receiver_id"]

            message = {
                "sender_id": user_id,
                "receiver_id": receiver_id,
                "content": data["content"]
            }

            delivered = await manager.send_message(
                message,
                receiver_id
            )

            await websocket.send_json({
                "status": "delivered" if delivered else "receiver_offline",
                "message": message
            })

    except WebSocketDisconnect:
        manager.disconnect(user_id)

@app.post("/users")
def create_user(user: UserCreate, db: Session = Depends(get_db)):

    existing_user = db.query(User).filter(
        User.email == user.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    new_user = User(
        username=user.username,
        email=user.email,
        password_hash=get_password_hash(user.password)
    )

    existing_username = db.query(User).filter(
    User.username == user.username
    ).first()

    if existing_username:
        raise HTTPException(
        status_code=400,
        detail="Username already taken"
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {
        "message": "User created successfully",
        "user_id": new_user.id,
        "username": new_user.username
    }

@app.get("/users", response_model=list[UserResponse])
def get_users(db: Session = Depends(get_db)):
    users = db.query(User).all()
    return users

@app.post("/posts")
def create_post(post: PostCreate, db: Session = Depends(get_db)):

    user = db.query(User).filter(
        User.id == post.user_id
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    new_post = Post(
        content=post.content,
        user_id=post.user_id
    )

    db.add(new_post)
    db.commit()
    db.refresh(new_post)

    create_activity(
    db,
    post.user_id,
    "post",
    "Created a new post"
    )

    return {
        "message": "Post created successfully",
        "post_id": new_post.id,
        "content": new_post.content,
        "user_id": new_post.user_id
    }


@app.get("/posts")
def get_posts(db: Session = Depends(get_db)):
    posts = db.query(Post).all()
    return posts


@app.put("/posts/{post_id}")
def update_post(
    post_id: int,
    updated_post: PostCreate,
    db: Session = Depends(get_db)
):
    post = db.query(Post).filter(
        Post.id == post_id
    ).first()

    if not post:
        raise HTTPException(
            status_code=404,
            detail="Post not found"
        )

    post.content = updated_post.content

    db.commit()
    db.refresh(post)

    return {
        "message": "Post updated successfully",
        "post_id": post.id,
        "content": post.content
    }

@app.delete("/posts/{post_id}")
def delete_post(post_id: int, db: Session = Depends(get_db)):

    post = db.query(Post).filter(
        Post.id == post_id
    ).first()

    if not post:
        raise HTTPException(
            status_code=404,
            detail="Post not found"
        )

    db.delete(post)
    db.commit()

    return {
        "message": "Post deleted successfully",
        "post_id": post_id
    }

@app.post("/comments")
def create_comment(
    comment: CommentCreate,
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(
        User.id == comment.user_id
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    post = db.query(Post).filter(
        Post.id == comment.post_id
    ).first()

    if not post:
        raise HTTPException(
            status_code=404,
            detail="Post not found"
        )

    new_comment = Comment(
        content=comment.content,
        user_id=comment.user_id,
        post_id=comment.post_id
    )

    db.add(new_comment)
    db.commit()
    db.refresh(new_comment)

    create_activity(
    db,
    comment.user_id,
    "comment",
    "Added a comment"
    )

    return {
        "message": "Comment created successfully",
        "comment_id": new_comment.id,
        "content": new_comment.content,
        "user_id": new_comment.user_id,
        "post_id": new_comment.post_id
    }

@app.get("/posts/{post_id}/comments")
def get_comments(post_id: int, db: Session = Depends(get_db)):

    post = db.query(Post).filter(
        Post.id == post_id
    ).first()

    if not post:
        raise HTTPException(
            status_code=404,
            detail="Post not found"
        )

    comments = db.query(Comment).filter(
        Comment.post_id == post_id
    ).all()

    return comments

@app.post("/likes")
def create_like(like: LikeCreate, db: Session = Depends(get_db)):

    user = db.query(User).filter(
        User.id == like.user_id
    ).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    post = db.query(Post).filter(
        Post.id == like.post_id
    ).first()

    if not post:
        raise HTTPException(status_code=404, detail="Post not found")

    existing_like = db.query(Like).filter(
        Like.user_id == like.user_id,
        Like.post_id == like.post_id
    ).first()

    if existing_like:
        raise HTTPException(
            status_code=400,
            detail="You already liked this post"
        )

    new_like = Like(
        user_id=like.user_id,
        post_id=like.post_id
    )

    db.add(new_like)
    db.commit()
    db.refresh(new_like)

    create_activity(
    db,
    like.user_id,
    "like",
    "Liked a post"
    )

    return {
        "message": "Post liked successfully",
        "like_id": new_like.id,
        "user_id": new_like.user_id,
        "post_id": new_like.post_id
    }

@app.get("/posts/{post_id}/likes")
def get_likes(post_id: int, db: Session = Depends(get_db)):

    post = db.query(Post).filter(Post.id == post_id).first()

    if not post:
        raise HTTPException(status_code=404, detail="Post not found")

    likes = db.query(Like).filter(Like.post_id == post_id).all()

    return likes

@app.post("/login")
def login(user_data: UserLogin, db: Session = Depends(get_db)):

    user = db.query(User).filter(
        User.email == user_data.email
    ).first()

    if not user:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    password_valid = verify_password(
        user_data.password,
        user.password_hash
    )

    if not password_valid:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    return {
        "message": "Login successful",
        "user_id": user.id,
        "username": user.username
    }

# Friendship
@app.post("/friend-requests")
def send_friend_request(
    request: FriendshipCreate,
    db: Session = Depends(get_db)
):
    if request.requester_id == request.receiver_id:
        raise HTTPException(
            status_code=400,
            detail="You cannot send a friend request to yourself"
        )

    requester = db.query(User).filter(
        User.id == request.requester_id
    ).first()

    receiver = db.query(User).filter(
        User.id == request.receiver_id
    ).first()

    if not requester or not receiver:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    existing_request = db.query(Friendship).filter(
        Friendship.requester_id == request.requester_id,
        Friendship.receiver_id == request.receiver_id
    ).first()

    if existing_request:
        raise HTTPException(
            status_code=400,
            detail="Friend request already exists"
        )

    new_request = Friendship(
        requester_id=request.requester_id,
        receiver_id=request.receiver_id,
        status="pending"
    )

    db.add(new_request)
    db.commit()
    db.refresh(new_request)

    return {
        "message": "Friend request sent successfully",
        "request_id": new_request.id,
        "status": new_request.status
    }

@app.get("/friend-requests/{user_id}")
def get_friend_requests(user_id: int, db: Session = Depends(get_db)):

    requests = db.query(Friendship).filter(
        Friendship.receiver_id == user_id,
        Friendship.status == "pending"
    ).all()

    return requests

@app.put("/friend-requests/{request_id}/accept")
def accept_friend_request(request_id: int, db: Session = Depends(get_db)):

    request = db.query(Friendship).filter(
        Friendship.id == request_id
    ).first()

    if not request:
        raise HTTPException(status_code=404, detail="Request not found")

    if request.status != "pending":
        raise HTTPException(status_code=400, detail="Request is not pending")

    request.status = "accepted"
    db.commit()

    return {"message": "Friend request accepted"}

@app.put("/friend-requests/{request_id}/reject")
def reject_friend_request(request_id: int, db: Session = Depends(get_db)):

    request = db.query(Friendship).filter(
        Friendship.id == request_id
    ).first()

    if not request:
        raise HTTPException(status_code=404, detail="Request not found")

    if request.status != "pending":
        raise HTTPException(status_code=400, detail="Request is not pending")

    request.status = "rejected"
    db.commit()

    return {"message": "Friend request rejected"}

@app.get("/friends/{user_id}")
def get_friends(user_id: int, db: Session = Depends(get_db)):

    friends = db.query(Friendship).filter(
        ((Friendship.requester_id == user_id) |
         (Friendship.receiver_id == user_id)),
        Friendship.status == "accepted"
    ).all()

    return friends

from sqlalchemy import or_, and_

@app.post("/messages")
def send_message(message: MessageCreate, db: Session = Depends(get_db)):

    sender = db.query(User).filter(
        User.id == message.sender_id
    ).first()

    receiver = db.query(User).filter(
        User.id == message.receiver_id
    ).first()

    if not sender or not receiver:
        raise HTTPException(status_code=404, detail="User not found")

    if message.sender_id == message.receiver_id:
        raise HTTPException(status_code=400, detail="Cannot message yourself")

    if not message.content.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty")

    new_message = Message(
        sender_id=message.sender_id,
        receiver_id=message.receiver_id,
        content=message.content
    )

    db.add(new_message)
    db.commit()
    db.refresh(new_message)

    return {
        "message": "Message sent successfully",
        "message_id": new_message.id,
        "sender_id": new_message.sender_id,
        "receiver_id": new_message.receiver_id,
        "content": new_message.content
    }


@app.get("/messages/{user1_id}/{user2_id}")
def get_messages(
    user1_id: int,
    user2_id: int,
    db: Session = Depends(get_db)
):

    messages = db.query(Message).filter(
        or_(
            and_(
                Message.sender_id == user1_id,
                Message.receiver_id == user2_id
            ),
            and_(
                Message.sender_id == user2_id,
                Message.receiver_id == user1_id
            )
        )
    ).order_by(Message.id.asc()).all()

    return messages

@app.get("/activity-feed")
def get_activity_feed(db: Session = Depends(get_db)):

    activities = (
        db.query(ActivityFeed)
        .order_by(ActivityFeed.created_at.desc())
        .all()
    )

    return activities