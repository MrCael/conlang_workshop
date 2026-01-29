import React from "react";

import { NavLink } from "react-router-dom";

export function LoggedOutHeader() {
    return (
        <div className="ms-auto d-flex gap-2">
            <NavLink className="btn btn-light btn-light-custom" to="/login">Sign In</NavLink>
            <NavLink className="btn btn-primary btn-primary-custom" to="/login">Sign Up</NavLink>
        </div>
    );
}