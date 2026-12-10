"use client";

import { Suspense, useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { EnvelopeSimple } from "phosphor-react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { LoginForm } from "@/components/auth/LoginForm";
import { SignUpForm } from "@/components/auth/SignUpForm";
import { toast } from "sonner";

function GoogleIcon() {
  return (
    <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      />
    </svg>
  );
}

function AuthContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<string>("login");
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (tabParam === "signup" || tabParam === "cadastro") {
      setActiveTab("signup");
    } else if (tabParam === "login" || tabParam === "entrar") {
      setActiveTab("login");
    }
  }, [searchParams]);

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) {
        toast.error("Erro ao autenticar com Google: " + error.message);
      } else if (data.url) {
        router.push(data.url);
      }
    } catch {
      toast.error("Ocorreu um erro ao conectar com o Google.");
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-[440px] border-border">
      <CardHeader className="space-y-2 px-8 pt-8 pb-4">
        <div className="flex items-center gap-3 pb-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <EnvelopeSimple className="h-[22px] w-[22px]" weight="bold" />
          </div>
          <span className="text-lg font-bold tracking-tight text-foreground">
            Meus Envelopes
          </span>
        </div>
        <CardTitle className="text-2xl font-bold tracking-tight">
          {activeTab === "login" ? "Acesse sua conta" : "Crie sua conta"}
        </CardTitle>
        <CardDescription>
          {activeTab === "login"
            ? "Acesse com seu e-mail e senha ou crie uma conta gratuita"
            : "Comece hoje a organizar suas finanças com o método de envelopes"}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6 px-8 pb-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="login">Entrar</TabsTrigger>
            <TabsTrigger value="signup">Cadastrar</TabsTrigger>
          </TabsList>

          <TabsContent value="login" className="space-y-4 focus-visible:outline-hidden">
            <LoginForm onNavigateToSignUp={() => setActiveTab("signup")} />
          </TabsContent>

          <TabsContent value="signup" className="space-y-4 focus-visible:outline-hidden">
            <SignUpForm
              onSuccess={() => setActiveTab("login")}
              onNavigateToLogin={() => setActiveTab("login")}
            />
          </TabsContent>
        </Tabs>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-card px-2 text-muted-foreground">
              ou continue com
            </span>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          className="w-full flex items-center justify-center"
          onClick={handleGoogleSignIn}
          disabled={isGoogleLoading}
        >
          <GoogleIcon />
          {isGoogleLoading ? "Conectando..." : "Google"}
        </Button>
      </CardContent>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 sm:p-8">
      <Suspense
        fallback={
          <Card className="w-full max-w-[440px] p-8 animate-pulse text-center">
            <div className="h-8 bg-muted rounded-md w-3/4 mx-auto mb-4" />
            <div className="h-4 bg-muted rounded-md w-1/2 mx-auto" />
          </Card>
        }
      >
        <AuthContent />
      </Suspense>
    </div>
  );
}
