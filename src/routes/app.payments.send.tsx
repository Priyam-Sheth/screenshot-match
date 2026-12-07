import { createFileRoute } from "@tanstack/react-router";
import { SendOptions } from "@/components/fintech/aani";

export const Route = createFileRoute("/app/payments/send")({ component: SendOptions });
