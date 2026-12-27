import Link from "next/link";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type SimpleCardProps = {
  title: string;
  description: string;
  href: string;
};

// The title's link is stretched over the card, so the whole card is
// clickable while the markup stays a real heading with one link inside.
const stretched =
  "text-left outline-none after:absolute after:inset-0 after:rounded-lg focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-offset-2";

/** Plain bordered card used for the solution and service lists on /services. */
export default function SimpleCard({
  title,
  description,
  href,
}: SimpleCardProps) {
  return (
    <Card
      className="relative h-full shadow-none transition-colors hover:bg-zinc-50"
    >
      <CardHeader className="space-y-2">
        <CardTitle className="text-xl font-medium leading-snug tracking-normal text-dcg-ink">
          <h3>
            <Link href={href} className={stretched}>
              {title}
            </Link>
          </h3>
        </CardTitle>
        <CardDescription className="text-base text-dcg-slate">
          {description}
        </CardDescription>
      </CardHeader>
    </Card>
  );
}
