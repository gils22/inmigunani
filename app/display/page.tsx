import { notFound } from "next/navigation";
import Display from "../_display/page";

/** /display hanya untuk dilihat di komputer sendiri (`next dev`). Di production tetap 404. */
export default function Page() {
  if (process.env.NODE_ENV !== "development") notFound();

  return <Display />;
}
