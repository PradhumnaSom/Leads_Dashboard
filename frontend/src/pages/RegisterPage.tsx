import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuthStore } from "../store/authStore";

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z
    .string()
    .min(8)
    .regex(/[A-Z]/, "Include uppercase letter")
    .regex(/[a-z]/, "Include lowercase letter")
    .regex(/[0-9]/, "Include number")
});

type FormValues = z.infer<typeof schema>;

const RegisterPage = (): JSX.Element => {
  const navigate = useNavigate();
  const { register: signup, isLoading } = useAuthStore();

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<FormValues>({
    resolver: zodResolver(schema)
  });

  return (
    <div>
      <h2 className="text-3xl font-bold">Create account</h2>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
        Create your sales account and start tracking leads instantly.
      </p>

      <form
        className="mt-8 grid gap-4"
        onSubmit={handleSubmit(async (values) => {
          try {
            await signup(values);
            toast.success("Account created");
            navigate("/dashboard", { replace: true });
          } catch (error) {
            const message = error instanceof Error ? error.message : "Registration failed";
            toast.error(message);
          }
        })}
      >
        <label className="grid gap-1 text-sm">
          Name
          <input
            className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 outline-none"
            {...register("name")}
          />
          {errors.name ? <span className="text-xs text-red-500">{errors.name.message}</span> : null}
        </label>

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
          {isLoading ? "Creating..." : "Create Account"}
        </button>
      </form>

      <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">
        Already have an account?{" "}
        <Link to="/login" className="font-semibold text-cyan-600">
          Sign in
        </Link>
      </p>
    </div>
  );
};

export default RegisterPage;
