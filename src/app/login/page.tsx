"use client";
import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faEnvelope,
  faKey,
  faRightToBracket,
  faSpinner,
} from "@fortawesome/free-solid-svg-icons";
import { cn } from "cn";
import ValidationAlert from "../_components/ValidationAlert";
import { supabase } from "@/utils/supabase";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/_hooks/useAuth";

// ログインページ /login  (第10回 4.9 のプログラムをもとにデザインを調整)
const Page: React.FC = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState("");
  const [loginError, setLoginError] = useState("");

  const router = useRouter();
  const { isLoading, session } = useAuth();

  // すでにログインしているときは管理画面に移動
  useEffect(() => {
    if (!isLoading && session) router.replace("/admin");
  }, [isLoading, session, router]);

  const updateEmailField = (value: string) => {
    setEmail(value);
    if (value.length > 0 && !value.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      setEmailError("メールアドレスの形式で入力してください。");
      return;
    }
    setEmailError("");
  };

  // フォームのログインボタンが押下されたときの処理
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setLoginError("");

    try {
      console.log("ログイン処理を実行します。");
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        setLoginError(
          `ログインIDまたはパスワードが違います（${error.code}）。`,
        );
        console.error(JSON.stringify(error, null, 2));
        return;
      }
      console.log("ログイン処理に成功しました。");
      router.replace("/admin");
    } catch (error) {
      setLoginError("ログイン処理中に予期せぬエラーが発生しました。");
      console.error(JSON.stringify(error, null, 2));
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 focus:outline-none";

  return (
    <main className="mx-auto max-w-sm pt-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 text-center">
          <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-indigo-50 text-xl text-indigo-600">
            <FontAwesomeIcon icon={faRightToBracket} />
          </div>
          <h1 className="text-2xl font-bold">ログイン</h1>
          <p className="text-sm text-slate-500">管理者用のページに入ります</p>
        </div>
        <ValidationAlert msg={loginError} />
        <form
          onSubmit={handleSubmit}
          className={cn("mt-2 space-y-4", isSubmitting && "opacity-50")}
        >
          <div className="space-y-1">
            <label htmlFor="email" className="block font-bold text-slate-700">
              <FontAwesomeIcon icon={faEnvelope} className="mr-1" />
              ログインID（email）
            </label>
            <input
              type="text"
              id="email"
              name="email"
              autoComplete="username"
              className={inputClass}
              placeholder="hoge@example.com"
              value={email}
              onChange={(e) => updateEmailField(e.target.value)}
              required
            />
            <ValidationAlert msg={emailError} />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="password"
              className="block font-bold text-slate-700"
            >
              <FontAwesomeIcon icon={faKey} className="mr-1" />
              パスワード
            </label>
            <input
              type="password"
              id="password"
              name="password"
              autoComplete="current-password"
              className={inputClass}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className={cn(
              "w-full rounded-lg px-5 py-2 font-bold",
              "bg-indigo-600 text-white hover:bg-indigo-700",
              "disabled:cursor-not-allowed disabled:opacity-50",
            )}
            disabled={
              isSubmitting ||
              emailError !== "" ||
              email.length === 0 ||
              password.length === 0
            }
          >
            {isSubmitting && (
              <FontAwesomeIcon icon={faSpinner} className="mr-1 animate-spin" />
            )}
            ログイン
          </button>
        </form>
      </div>
    </main>
  );
};

export default Page;
