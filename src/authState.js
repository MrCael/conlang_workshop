export class AuthState {
    static Unknown = new AuthState('unknown');
    static Authenticated = new AuthState('authenticated');
    static Unauthenticated = new AuthState('unauthenticated');
  
    constructor(name) {
        this.name = name;
    }
}

export class UserSession {
    constructor(_user) {
        this.setUser(_user);
    }

    setUser(_user) {
        this.user = _user;
        this.authState = _user ? AuthState.Authenticated : AuthState.Unauthenticated;

        return this;
    }
}