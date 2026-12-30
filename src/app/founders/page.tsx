import { permanentRedirect } from "next/navigation";

export default function FoundersRedirectPage() {
  permanentRedirect("/our-team");
}
