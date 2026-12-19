
// Get HTML elements
const blogForm = document.getElementById("blogForm");
const blogList = document.getElementById("blogList");
const searchInput = document.getElementById("searchInput");
const emptyMessage = document.getElementById("emptyMessage");

// Load saved posts from browser storage
let posts = JSON.parse(localStorage.getItem("blogPosts")) || [];

// Save posts
function savePosts() {
    localStorage.setItem("blogPosts", JSON.stringify(posts));
}

// Display all blog posts
function displayPosts(searchText = "") {
    blogList.innerHTML = "";

    const filteredPosts = posts.filter(post =>
        post.title.toLowerCase().includes(searchText.toLowerCase())
    );

    if (filteredPosts.length === 0) {
        emptyMessage.style.display = "block";

        emptyMessage.textContent = searchText
            ? "No matching blog posts found."
            : "No blog posts yet. Be the first to publish!";

        return;
    }

    emptyMessage.style.display = "none";

    filteredPosts.forEach(post => {
        const card = document.createElement("div");
        card.className = "blog-card";

        const title = document.createElement("h3");
        title.textContent = post.title;

        const meta = document.createElement("div");
        meta.className = "blog-meta";
        meta.textContent = `By ${post.author} • ${post.date}`;

        const content = document.createElement("p");
        content.textContent = post.content;

        const actions = document.createElement("div");
        actions.className = "blog-actions";

        const likeButton = document.createElement("button");
        likeButton.textContent = `♥ Like (${post.likes})`;
        likeButton.addEventListener("click", () => likePost(post.id));

        const shareButton = document.createElement("button");
        shareButton.textContent = "↗ Share";
        shareButton.addEventListener("click", () => sharePost(post.id));

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-button";
        deleteButton.addEventListener("click", () => deletePost(post.id));

        actions.append(likeButton, shareButton, deleteButton);

        card.append(title, meta, content, actions);
        blogList.appendChild(card);
    });
}

// Publish a new blog
blogForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = document.getElementById("title").value.trim();
    const author = document.getElementById("author").value.trim();
    const content = document.getElementById("content").value.trim();

    if (!title || !author || !content) {
        alert("Please fill in all fields.");
        return;
    }

    const newPost = {
        id: Date.now().toString(),
        title: title,
        author: author,
        content: content,
        likes: 0,
        date: new Date().toLocaleDateString()
    };

    posts.unshift(newPost);

    savePosts();
    displayPosts();

    blogForm.reset();

    alert("Your blog has been published successfully!");
});

// Like a blog
function likePost(id) {
    posts = posts.map(post => {
        if (post.id === id) {
            post.likes++;
        }
        return post;
    });

    savePosts();
    displayPosts(searchInput.value);
}

// Delete a blog
function deletePost(id) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this blog?"
    );

    if (!confirmDelete) return;

    posts = posts.filter(post => post.id !== id);

    savePosts();
    displayPosts(searchInput.value);
}

// Share a blog
async function sharePost(id) {
    const post = posts.find(post => post.id === id);

    if (!post) return;

    const shareText = `${post.title}\nBy ${post.author}\n\n${post.content}`;

    try {
        if (navigator.share) {
            await navigator.share({
                title: post.title,
                text: shareText
            });
        } else {
            await navigator.clipboard.writeText(shareText);
            alert("Blog details copied successfully!");
        }
    } catch (error) {
        if (error.name !== "AbortError") {
            alert("Unable to share this blog.");
        }
    }
}

// Search blogs by title
searchInput.addEventListener("input", function() {
    displayPosts(this.value);
});

// Show saved posts when page opens
displayPosts();
