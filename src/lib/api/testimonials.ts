import { TESTIMONIALS } from "@/lib/data/testimonials";
import type { Testimonial } from "@/lib/types";
import { delay } from "@/lib/api/delay";

export async function fetchTestimonials(): Promise<Testimonial[]> {
  return delay(TESTIMONIALS, 400);
}
