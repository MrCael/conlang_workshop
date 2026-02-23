import React from "react";

/* External Functions */
import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";

/* Internal Components */
import { Section } from "../ui/section";
import { Card } from "../ui/card";
import { Link as InlineLink } from "../ui/links/inline";
import { Button } from "../ui/button";
import { Input as UIInput } from "../ui/input";

export function Login({ onLogin }) {
    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    const usernameRef = useRef(null);
    const passwordRef = useRef(null);

    const [error, setError] = useState(null);

    async function formValidation() {
        var valid = true;
        var invalidInputs = [];
        
        setError(null);

        if (username.length === 0) {
            setError("Username cannot be empty");
            valid = false;
            invalidInputs.push(usernameRef);
        }

        if (password.length === 0) {
            setError("Password cannot be empty");
            valid = false;
            invalidInputs.push(passwordRef);
        }

        if (valid) {
            const response = await fetch("/api/login", {
                method: "post",
                body: JSON.stringify({ username, password}),
                headers: {
                    "Content-type": "application/json; charset=UTF-8"
                }
            });

            const body = await response.json();

            if (response?.status === 200) {
                navigate("/dashboard");
                onLogin();
            } else {
                setError(body.error);
                valid = false;
                invalidInputs.push(usernameRef);
            }
        }
        
        if (!valid && invalidInputs.length > 0) {
            invalidInputs[0].current.focus();
        }
    }

    return (
        <Section className="py-8">
            <Card variant="form" className="gap-2">
                <h1 className="font-bold text-4xl pb-6 px-8">
                    Log In to Conlang Workshop
                </h1>
                <div className="flex flex-col gap-4">
                    <UIInput ref={usernameRef} title="Username" type="text" placeholder="Username" onChange={setUsername} />
                    <UIInput ref={passwordRef} title="Password" type="password" placeholder="Password" onChange={setPassword} error={error} />
                </div>
                <Button variant="solid" size="lg" className="w-100 my-6" onClick={formValidation}>
                    Log In
                </Button>
                <p className="text-slate-600">
                    Don't have an account? <InlineLink to="/signup" className="text-violet-400 font-semibold">Sign Up</InlineLink>
                </p>
                <p className="text-slate-600">
                    Forgot your password? <InlineLink to="/reset-password" className="text-violet-400 font-semibold">Reset Password</InlineLink>
                </p>
            </Card>
        </Section>
    );
}