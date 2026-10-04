import React from "react";

/* External Functions */
import { useState, useRef } from "react";
import { cn } from "../../functions/utils";
import { useNavigate } from "react-router-dom";

/* External Components */
import { Check, X } from "lucide-react";

/* Internal Functions */
import { useUser } from "../../functions/hooks";
import { setAllowScroll } from "../../functions/utils";

/* Internal Components */
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { InputField } from "../ui/input/inputField";
import { PasswordField } from "../ui/input/passwordField";
import { Link as UILink } from "../ui/link";

const emailFormat = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function Signup() {
    const navigate = useNavigate();
    const { signup } = useUser();

    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [usernameError, setUsernameError] = useState(null);
    const [emailError, setEmailError] = useState(null);
    const [passwordError, setPasswordError] = useState(null);
    const [confirmPasswordError, setConfirmPasswordError] = useState(null);

    const usernameRef = useRef(null);
    const emailRef = useRef(null);
    const passwordRef = useRef(null);
    const confirmPasswordRef = useRef(null);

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

    const formValidation = async () => {
        var valid = true;
        var invalidInputs = [];
        
        setUsernameError(null);
        setEmailError(null);
        setPasswordError(null);
        setConfirmPasswordError(null);

        if (username.length === 0) {
            setUsernameError("Username must not be empty");
            valid = false;
            invalidInputs.push(usernameRef);
        }

        if (!emailFormat.test(email)) {
            setEmailError("Email address is not valid");
            valid = false;
            invalidInputs.push(emailRef);
        }

        if (email.length === 0) {
            setEmailError("Email address must not be empty");
            valid = false;
            invalidInputs.push(emailRef);
        }

        if (passwordRequirements.some((req) => !req.condition)) {
            setPasswordError("Password is not valid");
            valid = false;
            invalidInputs.push(passwordRef);
        }

        if (password.length === 0) {
            setPasswordError("Password must not be empty");
            valid = false;
            invalidInputs.push(passwordRef);
        }

        if (confirmPassword !== password) {
            setConfirmPasswordError("Passwords do not match");
            valid = false;
            invalidInputs.push(confirmPasswordRef);
        }

        if (confirmPassword.length === 0) {
            setConfirmPasswordError("Must confirm password");
            valid = false;
            invalidInputs.push(confirmPasswordError);
        }

        if (valid) {
            const response = await signup(username, email, password);
            const data = response.data;

            if (response.status === 201) {
                navigate("/projects");
            } else {
                if (data?.field === "username") {
                    setUsernameError(data.error);
                    valid = false;
                    invalidInputs.push(usernameRef);
                } else if (data?.field === "email") {
                    setEmailError(data.error);
                    valid = false;
                    invalidInputs.push(emailRef);
                } else { /* This should only fire if the request returned a 500 error */
                    setConfirmPasswordError(data.error);
                    valid = false;
                    invalidInputs.push(usernameRef);
                }
            }
        }

        if (!valid && invalidInputs.length > 0) invalidInputs[0].current.focus();
    };

    setAllowScroll(false);

    return (
        <main>
            <div className="mx-auto px-20 py-8">
                <Card variant="form" className="gap-2">
                    <h1 className="font-bold text-4xl">
                        Join Conlang Workshop
                    </h1>
                    <p className="text-slate-600">
                        Start your conlanging journey today!
                    </p>
                    <div className="flex flex-col gap-4">
                        <InputField ref={usernameRef} title="Username" placeholder="Username" onChange={setUsername} error={usernameError} autoFocus />
                        <InputField ref={emailRef} title="Email" placeholder="Email Address" type="email" onChange={setEmail} error={emailError} />
                        <PasswordField ref={passwordRef} title="Password" placeholder="Password" onChange={setPassword} error={passwordError}>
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
                        </PasswordField>
                        <PasswordField ref={confirmPasswordRef} title="Confirm Password" placeholder="Confirm Password" onChange={setConfirmPassword} error={confirmPasswordError} />
                    </div>
                    <Button variant="solid" size="lg" className="w-100 my-6" onClick={formValidation}>
                        Create Account
                    </Button>
                    <p className="text-slate-600">
                        Already have an account? <UILink to="/login" variant="inline" className="text-violet-400 font-semibold">Log In</UILink>
                    </p>
                    <p className="text-slate-400 w-150 text-center">
                        By clicking continue, you agree to our <UILink to="#" variant="legal">Terms of Service</UILink> and <UILink to="#" variant="legal">Privacy Policy</UILink>.
                    </p>
                </Card>
            </div>
        </main>
    );
}