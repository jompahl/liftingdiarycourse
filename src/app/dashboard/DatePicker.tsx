"use client";

import { useRouter, usePathname } from "next/navigation";
import { Input } from "@/components/ui/input";

export default function DatePicker({ date }: { date: string }) {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <Input
      type="date"
      value={date}
      onChange={(e) => {
        if (e.target.value) {
          router.push(`${pathname}?date=${e.target.value}`);
        }
      }}
      className="w-auto"
    />
  );
}
