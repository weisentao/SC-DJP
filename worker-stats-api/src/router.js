import { notFound } from "./http.js";

export class Router {
  constructor() {
    this.routes = [];
  }

  get(path, handler) {
    this.add("GET", path, handler);
  }

  post(path, handler) {
    this.add("POST", path, handler);
  }

  put(path, handler) {
    this.add("PUT", path, handler);
  }

  patch(path, handler) {
    this.add("PATCH", path, handler);
  }

  delete(path, handler) {
    this.add("DELETE", path, handler);
  }

  add(method, path, handler) {
    this.routes.push({ method, path, segments: splitPath(path), handler });
  }

  async handle(ctx) {
    const requestSegments = splitPath(ctx.url.pathname);
    let bestMatch = null;
    for (let routeIndex = this.routes.length - 1; routeIndex >= 0; routeIndex -= 1) {
      const route = this.routes[routeIndex];
      if (route.method !== ctx.req.method || route.segments.length !== requestSegments.length) {
        continue;
      }
      const params = {};
      let matched = true;
      for (let i = 0; i < route.segments.length; i += 1) {
        const routePart = route.segments[i];
        const requestPart = requestSegments[i];
        if (routePart.startsWith(":")) {
          params[routePart.slice(1)] = decodeURIComponent(requestPart);
        } else if (routePart !== requestPart) {
          matched = false;
          break;
        }
      }
      if (matched) {
        const staticSegmentCount = route.segments.filter((segment) => !segment.startsWith(":")).length;
        if (!bestMatch || staticSegmentCount > bestMatch.staticSegmentCount) {
          bestMatch = { route, params, staticSegmentCount };
        }
      }
    }
    if (bestMatch) {
      ctx.params = bestMatch.params;
      return bestMatch.route.handler(ctx);
    }
    return notFound();
  }
}

const splitPath = (path) => path.split("/").filter(Boolean);
