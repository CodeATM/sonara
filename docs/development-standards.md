# Development Standards & Coding Rules

Strict standards ensure maintainability across team members and future feature modules.

---

## 1. TypeScript Rules

- **Strict Mode Enabled**: `noImplicitAny`, `strictNullChecks`, `strictFunctionTypes` enforced via `tsconfig.json`.
- **No `any` Types**: Always define explicit interfaces or use `unknown` with narrowing.
- **Path Aliases**: Always use `@/...` for internal imports (e.g. `@/components/ui/button`, `@/lib/utils`).

---

## 2. State Management Rules

- **Server State**: Use TanStack Query (`@tanstack/react-query`) for all async data fetching, caching, and server mutations.
- **Form State**: Use `react-hook-form` paired with `@hookform/resolvers/zod` for form state and validation.
- **UI Transient State**: Use standard React `useState` / `useReducer` kept as close to the UI component as possible.

---

## 3. Form & Validation Pattern

```tsx
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const formSchema = z.object({
  title: z.string().min(2, "Title must be at least 2 characters"),
});

type FormValues = z.infer<typeof formSchema>;

export function FeatureForm() {
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
  });

  const onSubmit = (data: FormValues) => {
    console.log(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input {...register("title")} />
      {errors.title && <span>{errors.title.message}</span>}
    </form>
  );
}
```

---

## 4. API Service Pattern

Wrap API calls inside `services/api-client.ts`:

```ts
import { apiClient } from "@/services/api-client";
import { queryKeys } from "@/services/query-factory";
import { useQuery } from "@tanstack/react-query";

export function usePodcasts() {
  return useQuery({
    queryKey: queryKeys.podcasts.list({}),
    queryFn: () => apiClient.get("/podcasts"),
  });
}
```
