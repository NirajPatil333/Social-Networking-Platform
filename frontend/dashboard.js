
const API = "http://127.0.0.1:8000";

const userId = Number(localStorage.getItem("user_id"));
const username = localStorage.getItem("username");

if (!userId) {
    window.location.href = "index.html";
}

document.getElementById("welcomeUser").textContent =
    "Welcome, " + username;

const postsContainer = document.getElementById("postsContainer");

// Load all posts
async function loadPosts() {
    try {
        const response = await fetch(`${API}/posts`);

        if (!response.ok) {
            throw new Error("Unable to fetch posts");
        }

        const posts = await response.json();

        postsContainer.replaceChildren();


        for (const post of posts) {
            const card = document.createElement("div");
            card.className = "post-card social-post";

            // Post header
            const postHeader = document.createElement("div");
            postHeader.className = "post-header";

            const author = document.createElement("strong");
            author.className = "post-author";
            author.textContent = `👤 User ${post.user_id}`;

            const postLabel = document.createElement("span");
            postLabel.className = "post-label";
            postLabel.textContent = "Post";

            postHeader.append(author, postLabel);

            // Post content
            const content = document.createElement("p");
            content.className = "post-content";
            content.textContent = post.content;

            // Post actions
            const actions = document.createElement("div");
            actions.className = "post-actions";

            const likeButton = document.createElement("button");
            likeButton.className = "like-button";
            likeButton.textContent = "♥ Like";

            const likeCount = document.createElement("span");
            likeCount.className = "like-count";
            const deleteButton = document.createElement("button");
            deleteButton.className = "delete-button";
            deleteButton.textContent = "Delete";

            actions.append(likeButton, likeCount);

            if (Number(post.user_id) === Number(userId)) {

                actions.append(deleteButton);

                deleteButton.addEventListener("click", async () => {
                    const confirmDelete = confirm(
                        "Are you sure you want to delete this post?"
                    );

                    if (!confirmDelete) return;

                    try {
                        const response = await fetch(`${API}/posts/${post.id}`, {
                            method: "DELETE"
                        });

                        if (!response.ok) {
                            throw new Error("Failed to delete post");
                        }

                        loadPosts();

                    } catch (error) {
                        console.error(error);
                        alert("Could not delete the post.");
                    }
                });
            }
            // Comments section
            const commentsSection = document.createElement("div");
            commentsSection.className = "comments-section";

            const commentInput = document.createElement("input");
            commentInput.className = "comment-input";
            commentInput.placeholder = "Write a comment...";

            const commentButton = document.createElement("button");
            commentButton.className = "comment-button";
            commentButton.textContent = "Comment";

            const commentForm = document.createElement("div");
            commentForm.className = "comment-form";

            commentForm.append(commentInput, commentButton);

            const commentsContainer = document.createElement("div");
            commentsContainer.className = "comments-list";

            commentsSection.append(commentForm, commentsContainer);

            // Add everything to the post card
            card.append(
                postHeader,
                content,
                actions,
                commentsSection
            );

            postsContainer.appendChild(card);


            // Load like count
            async function updateLikeCount() {
                const response = await fetch(
                    `${API}/posts/${post.id}/likes`
                );

                if (response.ok) {
                    const likes = await response.json();
                    likeCount.textContent = ` ${likes.length} Likes`;
                }
            }

            // Like a post
            likeButton.addEventListener("click", async () => {
                const response = await fetch(`${API}/likes`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        user_id: userId,
                        post_id: post.id
                    })
                });

                const data = await response.json();

                if (response.ok) {
                    likeButton.textContent = "Liked";
                    likeButton.disabled = true;
                    await updateLikeCount();
                } else {
                    alert(data.detail || "Unable to like post");
                }
            });

            // Load comments
            async function loadComments() {
                const response = await fetch(
                    `${API}/posts/${post.id}/comments`
                );

                if (!response.ok) return;

                const comments = await response.json();

                commentsContainer.replaceChildren();

                comments.forEach(comment => {
                    const item = document.createElement("p");
                    item.textContent =
                        `User ${comment.user_id}: ${comment.content}`;

                    commentsContainer.appendChild(item);
                });
            }

            // Create comment
            commentButton.addEventListener("click", async () => {
                const comment = commentInput.value.trim();

                if (!comment) {
                    alert("Please enter a comment");
                    return;
                }

                const response = await fetch(`${API}/comments`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        content: comment,
                        user_id: userId,
                        post_id: post.id
                    })
                });

                const data = await response.json();

                if (response.ok) {
                    commentInput.value = "";
                    await loadComments();
                } else {
                    alert(data.detail || "Unable to add comment");
                }
            });

            await updateLikeCount();
            await loadComments();
        }

    } catch (error) {
        console.error("Post loading error:", error);
        postsContainer.textContent = "Unable to load posts.";
    }
}

// Create a post
document.getElementById("createPostBtn")
    .addEventListener("click", async () => {
        const content = document.getElementById("postContent").value.trim();
        const postMessage = document.getElementById("postMessage");

        if (!content) {
            postMessage.textContent = "Please write something.";
            return;
        }

        try {
            const response = await fetch(`${API}/posts`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    content: content,
                    user_id: userId
                })
            });

            const data = await response.json();

            if (response.ok) {
                document.getElementById("postContent").value = "";
                postMessage.textContent = "Post published successfully!";
                await loadPosts();
            } else {
                postMessage.textContent = data.detail || "Unable to publish post.";
            }

        } catch (error) {
            postMessage.textContent = "Server connection failed.";
        }
    });

// Logout
document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("user_id");
    localStorage.removeItem("username");
    window.location.href = "index.html";
});

loadPosts();


// Load user profile
async function loadProfile() {
    try {
        const response = await fetch(`${API}/users/${userId}/profile`);

        if (!response.ok) {
            throw new Error("Unable to load profile");
        }

        const user = await response.json();

        document.getElementById("profileUsername").textContent =
            "Username: " + user.username;

        document.getElementById("profileEmail").textContent =
            "Email: " + user.email;

        document.getElementById("newUsername").value = user.username;

        document.getElementById("profilePhoto").value =
            user.profile_photo || "";

    } catch (error) {
        document.getElementById("profileMessage").textContent =
            error.message;
    }
}

// Update user profile
document.getElementById("updateProfileBtn")
    .addEventListener("click", async () => {

        const username = document.getElementById("newUsername").value.trim();
        const profilePhoto = document.getElementById("profilePhoto").value.trim();
        const message = document.getElementById("profileMessage");

        if (!username) {
            message.textContent = "Username cannot be empty.";
            return;
        }

        const params = new URLSearchParams({
            username: username,
            profile_photo: profilePhoto
        });

        try {
            const response = await fetch(
                `${API}/users/${userId}/profile?${params}`,
                { method: "PUT" }
            );

            const data = await response.json();

            if (response.ok) {
                message.textContent = "Profile updated successfully!";
                localStorage.setItem("username", username);

                document.getElementById("welcomeUser").textContent =
                    "Welcome, " + username;

                await loadProfile();
            } else {
                message.textContent = data.detail || "Profile update failed.";
            }

        } catch (error) {
            message.textContent = "Server connection failed.";
        }
    });

// Load notifications
async function loadNotifications() {
    const container = document.getElementById("notificationsContainer");

    try {
        const response = await fetch(`${API}/notifications/${userId}`);

        if (!response.ok) {
            throw new Error("Unable to load notifications");
        }

        const notifications = await response.json();

        container.replaceChildren();

        if (notifications.length === 0) {
            container.textContent = "No notifications yet.";
            return;
        }

        notifications.forEach(notification => {
            const item = document.createElement("div");
            item.className = "notification-item";

            const message = document.createElement("p");
            message.textContent =
                notification.message +
                (notification.is_read ? " (Read)" : " (Unread)");

            item.appendChild(message);

            if (!notification.is_read) {
                const button = document.createElement("button");
                button.textContent = "Mark as Read";

                button.addEventListener("click", async () => {
                    const result = await fetch(
                        `${API}/notifications/${notification.id}/read`,
                        { method: "PUT" }
                    );

                    if (result.ok) {
                        await loadNotifications();
                    } else {
                        alert("Unable to update notification.");
                    }
                });

                item.appendChild(button);
            }

            container.appendChild(item);
        });

    } catch (error) {
        container.textContent = error.message;
    }
}

// Initial loading
loadProfile();
loadNotifications();


let selectedChatUser = null;

// Search users
document.getElementById("searchUsersBtn")
    .addEventListener("click", searchUsers);

async function searchUsers() {
    const username = document.getElementById("searchUsername").value.trim();
    const results = document.getElementById("searchResults");

    if (!username) {
        results.textContent = "Enter a username to search.";
        return;
    }

    try {
        const params = new URLSearchParams({ username });

        const response = await fetch(
            `${API}/search/users?${params}`
        );

        if (!response.ok) {
            throw new Error("User search failed");
        }

        const users = await response.json();
        results.replaceChildren();

        if (users.length === 0) {
            results.textContent = "No users found.";
            return;
        }

        users.forEach(user => {
            if (user.id === userId) return;

            const item = document.createElement("div");
            item.className = "search-user";

            const name = document.createElement("span");
            name.textContent = user.username;

            const button = document.createElement("button");
            button.textContent = "Message";

            const friendButton = document.createElement("button");
            friendButton.textContent = "Add Friend";

            friendButton.addEventListener("click", async () => {
                try {
                    const response = await fetch(`${API}/friend-requests`, {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            requester_id: userId,
                            receiver_id: user.id
                        })
                    });

                    const data = await response.json();

                    if (response.ok) {
                        friendButton.textContent = "Request Sent";
                        friendButton.disabled = true;
                    } else {
                        alert(data.detail || "Unable to send request");
                    }
                } catch (error) {
                    alert("Server connection failed");
                }
            });

            button.addEventListener("click", () => {
                openChat(user);
            });

            item.append(name, button, friendButton);
            results.appendChild(item);
        });

    } catch (error) {
        console.error(error);
        results.textContent = "Unable to search users.";
    }
}

// Open conversation
async function openChat(user) {
    selectedChatUser = user;

    showSection("messages");

    document.getElementById("chatWith").textContent =
        "Chat with " + user.username;

    await loadMessages();
}

// Load conversation history
async function loadMessages() {
    if (!selectedChatUser) return;

    const container = document.getElementById("messagesContainer");

    try {
        const response = await fetch(
            `${API}/messages/${userId}/${selectedChatUser.id}`
        );

        if (!response.ok) {
            throw new Error("Unable to load messages");
        }

        const messages = await response.json();

        container.replaceChildren();

        messages.forEach(message => {
            const item = document.createElement("div");

            item.className = message.sender_id === userId
                ? "chat-message mine"
                : "chat-message";

            item.textContent =
                (message.sender_id === userId ? "You: " : "Them: ") +
                message.content;

            container.appendChild(item);
        });

        container.scrollTop = container.scrollHeight;

    } catch (error) {
        console.error(error);
        container.textContent = "Unable to load conversation.";
    }
}

// Send message
document.getElementById("sendMessageBtn")
    .addEventListener("click", sendMessage);

async function sendMessage() {
    const input = document.getElementById("messageInput");
    const status = document.getElementById("messageStatus");
    const content = input.value.trim();

    if (!selectedChatUser) {
        status.textContent = "Select a user first.";
        return;
    }

    if (!content) {
        status.textContent = "Write a message first.";
        return;
    }

    try {
        const response = await fetch(`${API}/messages`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                sender_id: userId,
                receiver_id: selectedChatUser.id,
                content: content
            })
        });

        const data = await response.json();

        if (response.ok) {
            input.value = "";

            if (socket.readyState === WebSocket.OPEN) {
                socket.send(JSON.stringify({
                    receiver_id: selectedChatUser.id,
                    content: content
                }));
            } else {
                status.textContent = "Message saved. Live connection unavailable.";
            }

            await loadMessages();
        }

    } catch (error) {
        status.textContent = "Server connection failed.";
    }
}

// Real-time WebSocket connection
const socket = new WebSocket(
    `ws://127.0.0.1:8000/ws/${userId}`
);

socket.onopen = () => {
    console.log("WebSocket connected");
};

socket.onmessage = async (event) => {
    const data = JSON.parse(event.data);

    // Incoming message from another user
    if (data.sender_id && data.content) {
        if (
            selectedChatUser &&
            selectedChatUser.id === data.sender_id
        ) {
            await loadMessages();
        }
    }

    // Delivery confirmation
    if (data.status) {
        document.getElementById("messageStatus").textContent =
            data.status === "delivered"
                ? "Message delivered."
                : "Message saved, but receiver is offline.";
    }
};

socket.onclose = () => {
    console.log("WebSocket disconnected");
};

socket.onerror = (error) => {
    console.error("WebSocket error:", error);
};


// Load pending friend requests
async function loadFriendRequests() {
    const container = document.getElementById("friendRequestsContainer");

    try {
        const response = await fetch(
            `${API}/friend-requests/${userId}`
        );

        if (!response.ok) {
            throw new Error("Unable to load requests");
        }

        const requests = await response.json();
        container.replaceChildren();

        if (requests.length === 0) {
            container.textContent = "No pending friend requests.";
            return;
        }

        requests.forEach(request => {
            const item = document.createElement("div");
            item.className = "search-user";

            const name = document.createElement("span");
            name.textContent = `User ${request.requester_id}`;

            const accept = document.createElement("button");
            accept.textContent = "Accept";

            accept.addEventListener("click", async () => {
                const result = await fetch(
                    `${API}/friend-requests/${request.id}/accept`,
                    { method: "PUT" }
                );

                if (result.ok) {
                    await loadFriendRequests();
                    await loadFriends();
                } else {
                    alert("Unable to accept request");
                }
            });

            const reject = document.createElement("button");
            reject.textContent = "Reject";

            reject.addEventListener("click", async () => {
                const result = await fetch(
                    `${API}/friend-requests/${request.id}/reject`,
                    { method: "PUT" }
                );

                if (result.ok) {
                    await loadFriendRequests();
                } else {
                    alert("Unable to reject request");
                }
            });

            item.append(name, accept, reject);
            container.appendChild(item);
        });

    } catch (error) {
        container.textContent = error.message;
    }
}

// Load accepted friends
async function loadFriends() {
    const container = document.getElementById("friendsContainer");

    try {
        const response = await fetch(`${API}/friends/${userId}`);

        if (!response.ok) {
            throw new Error("Unable to load friends");
        }

        const friends = await response.json();
        container.replaceChildren();

        if (friends.length === 0) {
            container.textContent = "No friends yet.";
            return;
        }

        friends.forEach(friend => {
            const item = document.createElement("p");

            const friendId =
                friend.requester_id === userId
                    ? friend.receiver_id
                    : friend.requester_id;

            item.textContent = `User ${friendId}`;
            container.appendChild(item);
        });

    } catch (error) {
        container.textContent = error.message;
    }
}

// Initial loading
loadFriendRequests();
loadFriends();


// Load activity feed
async function loadActivity() {
    const container = document.getElementById("activityContainer");

    try {
        const response = await fetch(`${API}/activity-feed`);

        if (!response.ok) {
            throw new Error("Unable to load activity");
        }

        const activities = await response.json();
        container.replaceChildren();

        if (activities.length === 0) {
            container.textContent = "No recent activity.";
            return;
        }

        activities.forEach(activity => {
            const item = document.createElement("p");

            item.textContent =
                `User ${activity.user_id}: ${activity.description}`;

            container.appendChild(item);
        });

    } catch (error) {
        container.textContent = error.message;
    }
}

loadActivity();

async function loadFriendRequests() {
    const container = document.getElementById("friendRequestsContainer");

    try {
        const response = await fetch(`${API}/friend-requests/${userId}`);

        if (!response.ok) {
            throw new Error("Unable to load requests");
        }

        const requests = await response.json();
        container.replaceChildren();

        if (requests.length === 0) {
            container.textContent = "No pending friend requests.";
            return;
        }

        requests.forEach(request => {
            const item = document.createElement("div");
            item.className = "search-user";

            const name = document.createElement("span");
            name.textContent = `User ${request.requester_id}`;

            const accept = document.createElement("button");
            accept.textContent = "Accept";

            accept.addEventListener("click", async () => {
                const result = await fetch(
                    `${API}/friend-requests/${request.id}/accept`,
                    { method: "PUT" }
                );

                if (result.ok) {
                    await loadFriendRequests();
                    await loadFriends();
                } else {
                    alert("Unable to accept request");
                }
            });

            const reject = document.createElement("button");
            reject.textContent = "Reject";

            reject.addEventListener("click", async () => {
                const result = await fetch(
                    `${API}/friend-requests/${request.id}/reject`,
                    { method: "PUT" }
                );

                if (result.ok) {
                    await loadFriendRequests();
                } else {
                    alert("Unable to reject request");
                }
            });

            item.append(name, accept, reject);
            container.appendChild(item);
        });

    } catch (error) {
        console.error("Friend request error:", error);
        container.textContent = error.message;
    }
}

loadFriendRequests();


// =========================
// SIDEBAR NAVIGATION
// =========================

const navLinks = document.querySelectorAll(".nav-link");
const pageSections = document.querySelectorAll(".page-section");

function showSection(sectionId) {

    // Hide all sections
    pageSections.forEach(section => {
        section.classList.remove("active-section");
    });

    // Remove active state from all navigation buttons
    navLinks.forEach(link => {
        link.classList.remove("active");
    });

    // Display selected section
    const selectedSection = document.getElementById(sectionId);

    if (selectedSection) {
        selectedSection.classList.add("active-section");
    }

    // Highlight selected navigation button
    const selectedLink = document.querySelector(
        `.nav-link[data-section="${sectionId}"]`
    );

    if (selectedLink) {
        selectedLink.classList.add("active");
    }
}

// Handle sidebar clicks
navLinks.forEach(link => {

    link.addEventListener("click", () => {

        const sectionId = link.dataset.section;

        showSection(sectionId);

    });

});

// Show Dashboard by default
showSection("dashboard");

