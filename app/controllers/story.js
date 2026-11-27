// PRESENTATION LAYER (controller) - public "Our story" page.
import render from "../render.js";
import storyView from "../views/story.js";
import { getCurrentUser } from "../tasks/auth.js";
import { BeanService } from "../tasks/bean-service.js";

const beanService = new BeanService();

export default function storyController(request) {
  const stats = beanService.stats();
  const user = getCurrentUser(request);
  return render(() => storyView(stats, user), { title: "Our story - Bean Voyage", user });
}
