import React from "react";

/* External Functions */
import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";

/* Internal Functions */
import { useUser } from "../../functions/hooks";
import { setAllowScroll } from "../../functions/utils";

/* Internal Components */
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { InputField } from "../ui/input/inputField";
import { PasswordField } from "../ui/input/passwordField";
import { Link as UILink } from "../ui/link";

export function Login() {
    const navigate = useNavigate();
    const { login } = useUser();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState(null);

    const usernameRef = useRef(null);
    const passwordRef = useRef(null);

    const formValidation = async () => {
        let valid = true;
        let invalidInputs = [];
        let errorMessages = [];
        
        setError(null);

        if (username.length === 0) {
            errorMessages.push("Username cannot be empty");
            valid = false;
            invalidInputs.push(usernameRef);
        }

        if (password.length === 0) {
            errorMessages.push("Password cannot be empty");
            valid = false;
            invalidInputs.push(passwordRef);
        }

        if (valid) {
            const response = await login(username, password);

            if (response.status === 200) {
                navigate("/projects");
            } else {
                errorMessages.push(response.data.error);
                valid = false;
                invalidInputs.push(usernameRef);
            }
        }
        
        if (!valid && invalidInputs.length > 0) {
            setError(errorMessages[0]);
            invalidInputs[0].current.focus();
        }
    };

    setAllowScroll(false);

    return (
        <main>
            <div className="mx-auto px-20 py-8">
                <Card variant="form" className="gap-2">
                    <h1 className="font-bold text-4xl pb-6 px-8">
                        Log In to Conlang Workshop
                    </h1>
                    <div className="flex flex-col gap-4">
                        <InputField ref={usernameRef} title="Username" placeholder="Username" onChange={setUsername} autoFocus />
                        <PasswordField ref={passwordRef} title="Password" placeholder="Password" onChange={setPassword} error={error} />
                    </div>
                    <Button variant="solid" size="lg" className="w-100 my-6" onClick={formValidation}>
                        Log In
                    </Button>
                    <p className="text-slate-600">
                        Don't have an account? <UILink to="/signup" variant="inline" className="text-violet-400 font-semibold">Sign Up</UILink>
                    </p>
                    <p className="text-slate-600">
                        Forgot your password? <UILink to="/reset-password" variant="inline" className="text-violet-400 font-semibold">Reset Password</UILink>
                    </p>
                </Card>
            </div>
        </main>
    );
}