"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const jwt_auth_guard_1 = require("./jwt-auth.guard");
describe('JwtAuthGuard', () => {
    let guard;
    beforeEach(() => {
        guard = new jwt_auth_guard_1.JwtAuthGuard();
    });
    it('should be defined', () => {
        expect(guard).toBeDefined();
    });
    it('should extend AuthGuard', () => {
        expect(guard).toBeInstanceOf(jwt_auth_guard_1.JwtAuthGuard);
    });
});
//# sourceMappingURL=jwt-auth.guard.spec.js.map