import React from "react";

import { Link } from "react-router-dom";
import { useState, useEffect } from "react";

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
        if (password.length > 0 && password.length < 8) {
            setPasswordError("Password must be at least 8 characters long.");
        } else {
            setPasswordError(null);
        }
    }, [password]);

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
                    <UIInput title="Password" type="password" placeholder="Password" onChange={setPassword} error={passwordError} />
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