import { createSlice, createSelector } from '@reduxjs/toolkit';
import { getsubReddits, getComments } from '../api/api';

const initialState = {
    posts: [],
    isLoading: false,
    error: false,
    selectedSubreddit: '/r/pics/',
    searchTerm: '',
};

const redditSlice = createSlice({
    name: 'posts',
    initialState,
    reducers: {
        setPosts(state, action) {
            state.posts = action.payload;
        },
        getPosts(state) {
            state.error = false;
            state.isLoading = true;
        },
        getPostsFailed(state) {
            state.isLoading = false;
            state.error = true;
        },
        getPostsSuccess(state, action) {
            state.isLoading = false;
            state.posts = action.payload;
        },
        setSearchTerm(state, action) {
            state.searchTerm = action.payload;
        },
        setSelectedSubreddit(state, action) {
            state.selectedSubreddit = action.payload;
            state.searchTerm = '';
        },
        toggleShowingComments(state, action) {
            state.posts[action.payload].showingComments = !state.posts[action.payload].showingComments;
        },
        startGetComments(state, action) {
            state.posts[action.payload].showingComments = !state.posts[action.payload]
              .showingComments;
            if (!state.posts[action.payload].showingComments) {
              return;
            }
            state.posts[action.payload].loadingComments = true;
            state.posts[action.payload].error = false;
          },
          getCommentsSuccess(state, action) {
            state.posts[action.payload.index].loadingComments = false;
            state.posts[action.payload.index].comments = action.payload.comments;
          },
          getCommentsFailed(state, action) {
            state.posts[action.payload].loadingComments = false;
            state.posts[action.payload].error = true;
          },
    },
});


export const {
    setPosts,
    getPosts,
    getPostsFailed,
    getPostsSuccess,
    setSearchTerm,
    setSelectedSubreddit,
    toggleShowingComments,
    startGetComments,
    getCommentsSuccess,
    getCommentsFailed
} = redditSlice.actions;

export default redditSlice.reducer;

export const fetchPosts = (subreddit) => async (dispatch) => {
    try {
      dispatch(getPosts());
      const posts = await getPosts(subreddit);
  
      const postsWithMetadata = posts.map((post) => ({
        ...post,
        showingComments: false,
        comments: [],
        loadingComments: false,
        errorComments: false,
      }));
      dispatch(getPostsSuccess(postsWithMetadata));
    } catch (error) {
      dispatch(getPostsFailed());
    }
  };
  
  export const fetchComments = (index, permalink) => async (dispatch) => {
    try {
      dispatch(startGetComments(index));
      const comments = await getComments(permalink);
      dispatch(getCommentsSuccess({ index, comments }));
    } catch (error) {
      dispatch(getCommentsFailed(index));
    }
  };
  
  const selectPosts = (state) => state.reddit.posts;
  const selectSearchTerm = (state) => state.reddit.searchTerm;
  export const selectSelectedSubreddit = (state) =>
    state.reddit.selectedSubreddit;
  
  export const selectFilteredPosts = createSelector(
    [selectPosts, selectSearchTerm],
    (posts, searchTerm) => {
      if (searchTerm !== '') {
        return posts.filter((post) =>
          post.title.toLowerCase().includes(searchTerm.toLowerCase())
        );
      }
  
      return posts;
    }
  );
