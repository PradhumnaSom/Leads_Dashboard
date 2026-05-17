import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuthStore } from "../store/authStore";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1, "Password is required")
});

type FormValues = z.infer<typeof schema>;

const LoginPage = (): JSX.Element => {
  const navigate = useNavigate();
  const { login, isLoading } = useAuthStore();

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<FormValues>({
    resolver: zodResolver(schema)
  });

  return (
    <div>
      <h2 className="text-3xl font-bold">Welcome back</h2>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
        Sign in to manage your leads pipeline.
      </p>

      <form
        className="mt-8 grid gap-4"
        onSubmit={handleSubmit(async (values) => {
          try {
            await login(values);
            toast.success("Logged in");
            navigate("/dashboard", { replace: true });
          } catch (error) {
            const message = error instanceof Error ? error.message : "Login failed";
            toast.error(message);
          }
        })}
      >
        <label className="grid gap-1 text-sm">
          Email
          <input
            className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 outline-none"
            {...register("email")}
          />
          {errors.email ? <span className="text-xs text-red-500">{errors.email.message}</span> : null}
        </label>

        <label className="grid gap-1 text-sm">
          Password
          <input
            type="password"
            className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 outline-none"
            {...register("password")}
          />
          {errors.password ? <span className="text-xs text-red-500">{errors.password.message}</span> : null}
        </label>

        <button
          disabled={isLoading}
          className="mt-3 rounded-xl bg-slate-900 px-4 py-2.5 font-semibold text-white dark:bg-cyan-500"
        >
          {isLoading ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">
        New here?{" "}
        <Link to="/register" className="font-semibold text-cyan-600">
          Create account
        </Link>
      </p>
    </div>
  );
};

export default LoginPage;
