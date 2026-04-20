import { Post, Like, Dislike, Share, Comment } from "../models/post.model.js";
import { uploadToS3 } from "../utils/s3Upload.js";
import { deleteFromS3 } from "../utils/s3Delete.js";

// create post
const createPost = async (req, res) => {
  try {
    const { userId, caption, path } = req.body;

    if (!userId) {
      return res
        .status(400)
        .json({ status: "error", message: "User ID is required" });
    }

    // 🚀 Upload post image to S3
    let postImage = null;

    if (req.body.postImage && req.body.postImage.startsWith("data:")) {
      try {
        const base64Data = req.body.postImage.split(",")[1];
        const mimeType = req.body.postImage.split(";")[0].split(":")[1];
        const extension = mimeType.split("/")[1];

        const buffer = Buffer.from(base64Data, "base64");
        const fileName = `post_${Date.now()}.${extension}`;

        const mockFile = {
          buffer,
          originalname: fileName,
          mimetype: mimeType,
          size: buffer.length,
          fieldname: "postImage",
        };

        const uploaded = await uploadToS3(mockFile, userId);
        if (!uploaded.url) {
          uploaded.url = `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${uploaded.key}`;
        }
        postImage = uploaded;
      } catch (error) {
        console.error("Base64 post image error:", error);
        return res.status(400).json({ status: "error", message: "Invalid post image format" });
      }
    } else if (req.file) {
      const uploaded = await uploadToS3(req.file, userId);
      if (!uploaded.url) {
        uploaded.url = `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${uploaded.key}`;
      }
      postImage = uploaded;
    }

    // 📝 Create new post entry
    const newPost = new Post({
      userId,
      caption: caption || null,
      path: path || null,
      postImage: postImage,
    });

    await newPost.save();

    res.status(201).json({
      status: "success",
      data: newPost,
    });
  } catch (error) {
    console.error("Create Post Error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Server error",
    });
  }
};

// update post
const updatePost = async (req, res) => {
  try {
    const postId = req.params.id;
    const { userId, caption, path } = req.body;

    if (!postId) {
      console.warn("Post ID missing");
      return res
        .status(400)
        .json({ status: "error", message: "Post ID is required" });
    }

    if (!userId) {
      console.warn("User ID missing");
      return res
        .status(400)
        .json({ status: "error", message: "User ID is required" });
    }

    const post = await Post.findById(postId);

    if (!post) {
      console.warn("Post not found:", postId);
      return res
        .status(404)
        .json({ status: "error", message: "Post not found" });
    }

    // only allow the owner to edit
    if (post.userId.toString() !== userId) {
      console.warn("User not authorized to edit this post");
      return res.status(403).json({ status: "error", message: "Unauthorized" });
    }

    // Update caption/path
    if (caption !== undefined) post.caption = caption;
    if (path !== undefined) post.path = path;

    // Update image if provided
    if (req.body.postImage && req.body.postImage.startsWith("data:")) {
      try {
        const base64Data = req.body.postImage.split(",")[1];
        const mimeType = req.body.postImage.split(";")[0].split(":")[1];
        const extension = mimeType.split("/")[1];

        const buffer = Buffer.from(base64Data, "base64");
        const fileName = `post_${Date.now()}.${extension}`;

        const mockFile = {
          buffer,
          originalname: fileName,
          mimetype: mimeType,
          size: buffer.length,
          fieldname: "postImage",
        };

        const uploaded = await uploadToS3(mockFile, userId);
        if (!uploaded.url) {
          uploaded.url = `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${uploaded.key}`;
        }

        if (post.postImage?.key) {
          await deleteFromS3(post.postImage.key);
        }

        post.postImage = uploaded;
      } catch (error) {
        console.error("Base64 post image update error:", error);
        return res.status(400).json({ status: "error", message: "Invalid post image format" });
      }
    } else if (req.file) {
      const uploaded = await uploadToS3(req.file, userId);
      if (!uploaded.url) {
        uploaded.url = `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${uploaded.key}`;
      }

      if (post.postImage?.key) {
        await deleteFromS3(post.postImage.key);
      }

      post.postImage = uploaded;
    }

    await post.save();
    res.status(200).json({ status: "success", data: post });
  } catch (error) {
    console.error("Update Post Error:", error.message);
    res.status(500).json({ status: "error", message: "Server error" });
  }
};

// get posts by user id
const getPostsByUserId = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res
        .status(400)
        .json({ status: "error", message: "User ID is required" });
    }

    // Fetch posts with user's profile_image
    const posts = await Post.find({ userId })
      .sort({ createdAt: -1 })
      .populate("userId", "name profileImage");

    res.status(200).json({ status: "success", data: posts });
  } catch (error) {
    console.error("Get Posts Error:", error.message);
    res.status(500).json({ status: "error", message: "Server error" });
  }
};

// get all posts
const getAllPosts = async (req, res) => {
  try {
    // 🟩 Fetch all posts (latest first)
    const posts = await Post.find()
      .sort({ createdAt: -1 })
      .populate("userId", "fullName profileImage")
      .populate({
        path: "comments",
        populate: { path: "userId", select: "fullName profileImage" },
      });

    // 🟨 Now, get likes, dislikes, and shares for all posts in one go
    const postIds = posts.map((p) => p._id);

    const [likes, dislikes, shares] = await Promise.all([
      Like.find({ postId: { $in: postIds } }).populate(
        "userId",
        "fullName profileImage"
      ),
      Dislike.find({ postId: { $in: postIds } }).populate(
        "userId",
        "fullName profileImage"
      ),
      Share.find({ postId: { $in: postIds } }).populate(
        "userId",
        "fullName profileImage"
      ),
    ]);

    // 🟦 Group likes/dislikes/shares by postId
    const groupByPost = (arr) => {
      return arr.reduce((acc, item) => {
        const id = item.postId.toString();
        if (!acc[id]) acc[id] = [];
        acc[id].push({
          _id: item.userId?._id,
          name: item.userId?.fullName || "User",
          avatar: item.userId?.profileImage?.url || null,
        });
        return acc;
      }, {});
    };

    const likesMap = groupByPost(likes);
    const dislikesMap = groupByPost(dislikes);
    const sharesMap = groupByPost(shares);

    // 🟧 Format final response
    const formattedPosts = posts.map((post) => {
      const author = post.userId || {};
      return {
        _id: post._id,
        userId: author._id || null,
        user: author.fullName || "User",
        avatar: author.profileImage?.url || null,
        caption: post.caption,
        postImage: post.postImage,
        likes: likesMap[post._id] || [],
        dislikes: dislikesMap[post._id] || [],
        shares: sharesMap[post._id] || [],
        createdAt: post.createdAt,
        updatedAt: post.updatedAt,
        comments: (post.comments || []).map((c) => {
          const commentAuthor = c.userId || {};
          return {
            _id: c._id,
            userId: commentAuthor._id || null,
            user: commentAuthor.fullName || "User",
            avatar: commentAuthor.profileImage?.url || null,
            comment: c.comment,
            createdAt: c.createdAt,
          };
        }),
      };
    });

    return res.status(200).json({
      status: "success",
      count: formattedPosts.length,
      data: formattedPosts,
    });
  } catch (error) {
    console.error("❌ Get All Posts Error:", error);
    res.status(500).json({
      status: "error",
      message: "Server error while fetching posts",
    });
  }
};

// comment post
const commentPost = async (req, res) => {
  const { userId, postId, comment } = req.body;
  if (!userId || !postId || !comment)
    return res
      .status(400)
      .json({ status: "error", message: "Required fields missing" });

  try {
    const newComment = new Comment({ userId, postId, comment });
    await newComment.save();

    await Post.findByIdAndUpdate(postId, {
      $push: { comments: newComment._id },
    });

    res.json({ status: "success", data: newComment });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

// like post
const likePost = async (req, res) => {
  const { userId, postId } = req.body;
  if (!userId || !postId)
    return res
      .status(400)
      .json({ status: "error", message: "Required fields missing" });

  try {
    const post = await Post.findById(postId);
    if (!post)
      return res
        .status(404)
        .json({ status: "error", message: "Post not found" });

    // Check if user already liked
    const existingLike = await Like.findOne({ userId, postId });
    if (existingLike) {
      // Remove like
      await Like.findByIdAndDelete(existingLike._id);
      await Post.findByIdAndUpdate(postId, {
        $pull: { likes: existingLike._id },
      });
      return res.json({ status: "success", message: "Like removed" });
    }

    // Remove dislike if exists
    const existingDislike = await Dislike.findOne({ userId, postId });
    if (existingDislike) {
      await Dislike.findByIdAndDelete(existingDislike._id);
      await Post.findByIdAndUpdate(postId, {
        $pull: { dislikes: existingDislike._id },
      });
    }

    // Add like
    const like = new Like({ userId, postId });
    await like.save();
    await Post.findByIdAndUpdate(postId, { $push: { likes: like._id } });

    res.json({ status: "success", message: "Post liked", data: like });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

// dislike post
const dislikePost = async (req, res) => {
  const { userId, postId } = req.body;
  if (!userId || !postId)
    return res
      .status(400)
      .json({ status: "error", message: "Required fields missing" });

  try {
    const post = await Post.findById(postId);
    if (!post)
      return res
        .status(404)
        .json({ status: "error", message: "Post not found" });

    // Check if user already disliked
    const existingDislike = await Dislike.findOne({ userId, postId });
    if (existingDislike) {
      // Remove dislike
      await Dislike.findByIdAndDelete(existingDislike._id);
      await Post.findByIdAndUpdate(postId, {
        $pull: { dislikes: existingDislike._id },
      });
      return res.json({ status: "success", message: "Dislike removed" });
    }

    // Remove like if exists
    const existingLike = await Like.findOne({ userId, postId });
    if (existingLike) {
      await Like.findByIdAndDelete(existingLike._id);
      await Post.findByIdAndUpdate(postId, {
        $pull: { likes: existingLike._id },
      });
    }

    // Add dislike
    const dislike = new Dislike({ userId, postId });
    await dislike.save();
    await Post.findByIdAndUpdate(postId, { $push: { dislikes: dislike._id } });

    res.json({ status: "success", message: "Post disliked", data: dislike });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

// share post
const sharePost = async (req, res) => {
  const { userId, postId } = req.body;
  if (!userId || !postId)
    return res
      .status(400)
      .json({ status: "error", message: "Required fields missing" });

  try {
    const share = new Share({ userId, postId });
    await share.save();

    await Post.findByIdAndUpdate(postId, { $push: { shares: share._id } });

    res.json({ status: "success", data: share });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

// delete post
const deletePost = async (req, res) => {
  const { postId } = req.params; // postId comes from URL
  const { userId } = req.body; // verify the user who is deleting

  if (!postId || !userId) {
    return res
      .status(400)
      .json({ status: "error", message: "Required fields missing" });
  }

  try {
    const post = await Post.findById(postId);
    if (!post)
      return res
        .status(404)
        .json({ status: "error", message: "Post not found" });

    // Optional: check if user owns the post
    if (post.userId.toString() !== userId) {
      return res.status(403).json({ status: "error", message: "Unauthorized" });
    }

    // Delete related shares, likes, comments
    await Share.deleteMany({ postId });
    await Comment.deleteMany({ postId });
    await Like.deleteMany({ postId });

    // Delete post image from S3 if exists
    if (post.postImage?.key) {
      await deleteFromS3(post.postImage.key);
    }

    // Delete the post
    await Post.findByIdAndDelete(postId);

    res.json({ status: "success", message: "Post deleted successfully" });
  } catch (err) {
    console.error("Delete Post Error:", err);
    res.status(500).json({ status: "error", message: err.message });
  }
};

export {
  createPost,
  updatePost,
  getPostsByUserId,
  getAllPosts,
  commentPost,
  likePost,
  dislikePost,
  sharePost,
  deletePost,
};
