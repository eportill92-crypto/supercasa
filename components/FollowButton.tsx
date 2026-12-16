"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { followUser, unfollowUser, type FollowActionStatus } from "@/lib/actions/follows";

export default function FollowButton({
  targetUserId,
  initialStatus,
}: {
  targetUserId: string;
  initialStatus: "none" | "pending" | "accepted";
}) {
  const router = useRouter();
  const [status, setStatus] = useState<"none" | FollowActionStatus>(initialStatus);
  const [isPending, startTransition] = useTransition();

  function onFollow() {
    startTransition(async () => {
      const { status } = await followUser(targetUserId);
      setStatus(status);
      router.refresh();
    });
  }

  function onUnfollow() {
    startTransition(async () => {
      await unfollowUser(targetUserId);
      setStatus("none");
      router.refresh();
    });
  }

  if (status === "accepted") {
    return (
      <button type="button" disabled={isPending} onClick={onUnfollow} className="btn-secondary disabled:opacity-50">
        Siguiendo
      </button>
    );
  }

  if (status === "pending") {
    return (
      <button type="button" disabled={isPending} onClick={onUnfollow} className="btn-secondary disabled:opacity-50">
        Solicitud enviada
      </button>
    );
  }

  return (
    <button type="button" disabled={isPending} onClick={onFollow} className="btn-primary disabled:opacity-50">
      Seguir
    </button>
  );
}
