import React from "react";

import { Link } from "react-router-dom";

import { Section } from "../ui/section";
import { Card } from "../ui/card";
import { Link as UILink } from "../ui/link";
import { Button } from "../ui/button";
import { Input } from "../ui/input";

export function Signup() {
    const emailFormat = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    return (
        <Section className="py-8">
            <Card variant="section" size="lg" className="gap-4">
                <h1 className="font-bold text-4xl">
                    Join Conlang Workshop
                </h1>
                <p className="text-slate-600">
                    Start your conlanging journey today!
                </p>
                <div className="flex flex-col gap-6">
                    <Input type="text" title="Username" placeholder="Username" />
                    <Input type="email" title="Email" placeholder="Email Address" />
                    <Input type="password" title="Password" placeholder="Password" />
                    <Input type="password" title="Confirm Password" placeholder="Confirm Password" />
                </div>
                <Button variant="solid" size="lg" className="w-100 my-2" asChild>
                    <Link href="#">
                        Create Account
                    </Link>
                </Button>
                <p className="text-slate-600">
                    Already have an account? <UILink to="#" className="text-violet-400 font-semibold">Sign In</UILink>
                </p>
                <p className="text-slate-400 w-150 text-center">
                    By clicking continue, you agree to our <UILink to="#" variant="legal">Terms of Service</UILink> and <UILink to="#" variant="legal">Privacy Policy</UILink>.
                </p>
            </Card>
        </Section>
    );
}