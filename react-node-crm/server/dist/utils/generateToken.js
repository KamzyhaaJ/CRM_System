import jwt from 'jsonwebtoken';
const generateToken = (id, tenantId) => {
    return jwt.sign({ id, tenantId }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};
export default generateToken;
//# sourceMappingURL=generateToken.js.map