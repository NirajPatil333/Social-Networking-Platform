from sqlalchemy import String , Integer , Column , ForeignKey , Text , Boolean , UniqueConstraint
from sqlalchemy.orm import relationship
from database import Base
from sqlalchemy import DateTime
from sqlalchemy.sql import func


class User(Base):
    __tablename__ = 'users'

    id = Column(Integer, primary_key=True , index=True)
    username = Column(String(50) , unique=True, nullable=False)
    email= Column(String(100) , unique=True, nullable=False)
    password_hash = Column(String(255) , nullable=False)
    profile_photo =Column(String(255), nullable=True)

    posts = relationship("Post" , back_populates="owner")
    comments = relationship("Comment", back_populates="author")
    likes = relationship("Like", back_populates="user")
    notifications =relationship("Notification", back_populates="user")

    send_request= relationship("Friendship" , foreign_keys="Friendship.requester_id", back_populates="requester")
    received_request= relationship("Friendship" , foreign_keys="Friendship.receiver_id",   back_populates="receiver")


class Post(Base):
    __tablename__ = 'posts'

    id = Column(Integer, primary_key=True , index=True)
    content = Column(Text, nullable=False)
    user_id = Column(Integer , ForeignKey("users.id") , nullable=False)

    owner = relationship("User" , back_populates='posts') 
    comments = relationship("Comment", back_populates="post")
    likes = relationship("Like", back_populates="post")

class Comment(Base):
    __tablename__ = "comments"

    id = Column(Integer ,primary_key=True, index=True)
    content= Column(Text, nullable=False)

    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    post_id = Column(Integer , ForeignKey("posts.id"), nullable=False)

    author= relationship("User" , back_populates="comments")
    post = relationship("Post" , back_populates="comments")


class Like(Base):
    __tablename__ = "likes"

    id = Column(Integer ,primary_key=True, index=True)


    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    post_id = Column(Integer , ForeignKey("posts.id"), nullable=False)

    user= relationship("User" , back_populates="likes")
    post = relationship("Post" , back_populates="likes")

    __table_args__ = (
    UniqueConstraint("user_id", "post_id", name="unique_user_post_like"),
    )


class Friendship(Base):
    __tablename__ = "friendships"
    
    id = Column(Integer ,primary_key=True, index=True)

    requester_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    receiver_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    status = Column(String(50) , default="pending", nullable=False)

    requester = relationship("User" , foreign_keys=[requester_id], back_populates="send_request")
    receiver = relationship("User" , foreign_keys=[receiver_id], back_populates="received_request")


class Message(Base):
    __tablename__ = "messages"

    id = Column(Integer, primary_key=True, index=True)
    
    sender_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    receiver_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    content= Column(Text, nullable=False)

    sender = relationship("User" , foreign_keys=[sender_id])
    receiver = relationship("User" , foreign_keys=[receiver_id])

class Notification(Base):
    __tablename__ = "notifications"
    
    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    message =Column(String(255), nullable=False)
    is_read=Column(Boolean, default=False)

    user = relationship("User" , back_populates="notifications")


class ActivityFeed(Base):
    __tablename__ ="activity_feed"

    id= Column(Integer, primary_key=True , index=True)
    user_id = Column(Integer, ForeignKey("users.id") , nullable=False)
    activity_type=Column(String(50), nullable=False)
    description=Column(String(255), nullable=False)
    created_at =Column(DateTime ,server_default=func.now())

    user= relationship("User")