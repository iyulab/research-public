import type { APIRoute } from "astro";
import { fullText } from "../../lib/full-text";

export const GET: APIRoute = ({ site }) => fullText("en", site);
