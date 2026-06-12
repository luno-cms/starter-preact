import { render } from "preact";
import { Router, Route } from "preact-router";
import { BlogPage } from "./pages/BlogPage";
import { BlogPostPage } from "./pages/BlogPostPage";
import "./starter.css";

function App() {
  return (
    <Router>
      <Route path="/blog/:slug" component={BlogPostPage} />
      <Route path="/blog" component={BlogPage} />
      <Route path="/" component={RedirectBlog} />
    </Router>
  );
}

function RedirectBlog() {
  if (typeof window !== "undefined") window.location.replace("/blog");
  return null;
}

render(<App />, document.getElementById("app")!);
