import { InviteExperience } from "@/components/InviteExperience";

export default function Home() {
  return (
    <main className="page-wrap flex-1">
      <div className="mx-auto w-full max-w-lg px-4 py-10 sm:py-14">
        <InviteExperience />
      </div>
    </main>
  );
}