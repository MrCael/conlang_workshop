import React from "react";

import { Section } from "../ui/section";
import { Card } from "../ui/card";
import { Link as UILink } from "../ui/link";
import { Button } from "../ui/button";

export function Signup() {
    return (
        <Section>
            <Card variant="section" size="lg" className="gap-8">
                <h1 className="font-bold text-4xl">
                    Join Conlang Workshop
                </h1>
                <p className="text-slate-600">
                    Start your conlanging journey today!
                </p>
                <div className="flex flex-col gap-6">
                    <div>
                        <p>
                            Username
                        </p>
                        <input type="text" className="border border-slate-300 rounded-md p-2 w-70" />
                    </div>
                    <div>
                        <p>
                            Email Address
                        </p>
                        <input type="email" className="border border-slate-300 rounded-md p-2 w-70" />
                    </div>
                    <div>
                        <p>
                            Password
                        </p>
                        <input type="password" className="border border-slate-300 rounded-md p-2 w-70" />
                    </div>
                </div>
                <Button variant="solid" size="lg">
                    Create Account
                </Button>
                <p className="text-slate-600">
                    Already have an account? <UILink href="#" className="text-violet-400 font-semibold">Sign In</UILink>
                </p>
                <p className="text-slate-400 w-150 text-center">
                    By clicking continue, you agree to our <UILink href="#" variant="legal">Terms of Service</UILink> and <UILink href="#" variant="legal">Privacy Policy</UILink>.
                </p>
            </Card>
        </Section>
    );
}