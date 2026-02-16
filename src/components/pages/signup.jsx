import React from "react";

import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { Check, X } from "lucide-react";
import { cn } from "../utils";

import { Section } from "../ui/section";
import { Card } from "../ui/card";
import { Link as UILink } from "../ui/link";
import { Button } from "../ui/button";
import { Input as UIInput } from "../ui/input";

export function Signup() {
    const [username, setUsername] = useState("");
    const [usernameError, setUsernameError] = useState(null);

    const [email, setEmail] = useState("");
    const [emailError, setEmailError] = useState(null);

    const [password, setPassword] = useState("");
    const [passwordError, setPasswordError] = useState(null);

    const [confirmPassword, setConfirmPassword] = useState("");
    const [confirmPasswordError, setConfirmPasswordError] = useState(null);

    const emailFormat = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    // const passwordFormat =

    const passwordRequirements = [
        {
            condition: password.length >= 8,
            requirement: "At least 8 characters"
        },
        {
            condition: /[a-z]/.test(password),
            requirement: "At least one lowercase letter"
        },
        {
            condition: /[A-Z]/.test(password),
            requirement: "At least one uppercase letter"
        },
        {
            condition: /[0-9]/.test(password),
            requirement: "At least one number"
        },
        {
            condition: /[^A-Za-z0-9]/.test(password),
            requirement: "At least one special character"
        }
    ];

    function submit() {
        var valid = true;
    }

    useEffect(() => {
        if (email.length > 0 && !emailFormat.test(email)) {
            setEmailError("Please enter a valid email address.");
        } else {
            setEmailError(null);
        }
    }, [email]);

    useEffect(() => {
        if (confirmPassword.length > 0 && password.length > 0 && confirmPassword !== password) {
            setConfirmPasswordError("Passwords do not match.");
        } else {
            setConfirmPasswordError(null);
        }
    }, [password, confirmPassword]);

    return (
        <Section className="py-8">
            <Card variant="section" size="lg" className="gap-2">
                <h1 className="font-bold text-4xl">
                    Join Conlang Workshop
                </h1>
                <p className="text-slate-600">
                    Start your conlanging journey today!
                </p>
                <div className="flex flex-col gap-4">
                    <UIInput title="Username" placeholder="Username" onChange={setUsername} error={usernameError} />
                    <UIInput title="Email" placeholder="Email Address" onChange={setEmail} error={emailError} />
                    <UIInput title="Password" type="password" placeholder="Password" onChange={setPassword} error={passwordError}>
                        <div className="hidden peer-has-focus:block">
                            {passwordRequirements.map((req, index) => {
                                const Icon = req.condition ? Check : X;
                                const color = req.condition ? "text-green-400" : "text-red-400";

                                return (
                                    <p key={index} className={cn("flex items-center", color)}>
                                        <Icon className="inline-block mx-2" />
                                        {req.requirement}
                                    </p>
                                );
                            })}
                        </div>
                    </UIInput>
                    <UIInput title="Confirm Password" type="password" placeholder="Confirm Password" onChange={setConfirmPassword} error={confirmPasswordError} />
                </div>
                <Button variant="solid" size="lg" className="w-100 my-6" asChild>
                    <Link to="#">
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