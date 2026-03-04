import jwt from 'jsonwebtoken';

const generateToken = (id: string, tenantId: string | null) => {
    return jwt.sign({ id, tenantId }, process.env.JWT_SECRET as string, {
        expiresIn: '30d',
    });
};

export default generateToken;
