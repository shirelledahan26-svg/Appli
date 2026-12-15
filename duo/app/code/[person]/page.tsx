import { notFound } from "next/navigation";
import { CodePad } from "@/components/CodePad";
import { isPerson } from "@/lib/people";

export function generateStaticParams() {
  return [{ person: "yoel" }, { person: "shirelle" }];
}

export default async function CodePage({ params }: PageProps<"/code/[person]">) {
  const { person } = await params;
  if (!isPerson(person)) notFound();
  return <CodePad person={person} />;
}
