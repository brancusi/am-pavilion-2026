(ns amp.pages.blog.registry
  "Post registry — maps slug strings to post metadata and render components.
   To add a new post:
   1. Create a namespace under amp.pages.blog.posts.*
   2. Export a `post-content` defnc component.
   3. Add its listing to amp.data.journal/posts.
   4. Require the namespace here and add it to `components`."
  (:require
   [amp.data.journal :as journal]
   [amp.pages.blog.posts.an-alive-gesture :as post-alive]
   [amp.pages.blog.posts.blue-yellow-maquette :as post-byby]
   [amp.pages.blog.posts.carried-by-hand :as post-carried]
   [amp.pages.blog.posts.carrying :as post-carrying]
   [amp.pages.blog.posts.making-a-flag :as post-flag]
   [amp.pages.blog.posts.reflections :as post-reflections]
   [amp.pages.blog.posts.seven-steps-to-heaven :as post-steps]
   [amp.pages.blog.posts.the-studio-play-balance :as post-studio]
   [amp.pages.blog.posts.the-weight-of-the-flag :as post-weight]
   [amp.pages.blog.posts.this-fits-this :as post-fits]
   [amp.pages.blog.posts.off-the-shelf :as post-shelf]
   [amp.pages.blog.posts.what-we-carried :as post-carried-close]))

(def ^:private components
  {"reflections"             post-reflections/post-content
   "what-we-carried"         post-carried-close/post-content
   "an-alive-gesture"        post-alive/post-content
   "off-the-shelf"           post-shelf/post-content
   "this-fits-this"          post-fits/post-content
   "the-weight-of-the-flag"  post-weight/post-content
   "seven-steps-to-heaven"   post-steps/post-content
   "making-a-flag"           post-flag/post-content
   "carrying"                post-carrying/post-content
   "carried-by-hand"         post-carried/post-content
   "the-studio-play-balance" post-studio/post-content
   "blue-yellow-maquette"    post-byby/post-content})

(defn posts
  "Journal listings joined with their render component, in the current
   locale. Newest first.
   Each entry: {:slug :title :date :summary :cover-image :kind :component}"
  []
  (mapv #(assoc % :component (components (:slug %))) (journal/posts)))

(defn posts-by-slug
  "Lookup map: slug string → post map."
  []
  (into {} (map (juxt :slug identity) (posts))))

