from pydantic import BaseModel, EmailStr, Field, field_validator

class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: int
    username: str
    email: EmailStr

    class Config:
        from_attributes = True

class PostCreate(BaseModel):
    content: str = Field(min_length=1)
    user_id: int
    @field_validator("content")
    @classmethod
    def content_not_empty(cls, value):
        if not value.strip():
           raise ValueError("Content cannot be empty")
        return value

class CommentCreate(BaseModel):
    content: str = Field(min_length=1)
    user_id: int
    post_id: int
    @field_validator("content")
    @classmethod
    def content_not_empty(cls, value):
        if not value.strip():
           raise ValueError("Content cannot be empty")
        return value

class LikeCreate(BaseModel):
      user_id: int
      post_id:int

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class FriendshipCreate(BaseModel):
    requester_id: int
    receiver_id: int

class MessageCreate(BaseModel):
    sender_id: int
    receiver_id: int
    content : str

class NotificationResponse(BaseModel):
    id: int
    user_id: int
    message: str
    is_read: bool

    class Config:
        from_attributes = True