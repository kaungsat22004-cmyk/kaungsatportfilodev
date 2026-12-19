import blogsSeed from "./blogs.json";
import type { BlogPost } from "@/src/types/cms";

export type { BlogPost };

export const blogPosts: BlogPost[] = blogsSeed as BlogPost[];
