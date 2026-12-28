
export const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

export const validateRequired = (value) => {
    return String(value ?? "").trim().length > 0;
};

export const validatePhone = (phone) => {
    return /^[0-9]{10,15}$/.test(phone);
};

export const validatePositiveNumber = (value) => {
    return Number.isFinite(Number(value)) && Number(value) > 0;
};

export const validatePassword = (password) => {
    return typeof password === "string" && password.length >= 8;
};

export const validateForm = (values, rules) => {
    const errors = {};

    Object.entries(rules).forEach(([field, validators]) => {
        for (const validator of validators) {
            const message = validator(values[field], values);

            if (message) {
                errors[field] = message;
                break;
            }
        }
    });

    return errors;
};

export const rules = {
    required: (value) =>
        validateRequired(value) ? "" : "This field is required.",

    email: (value) =>
        validateEmail(value) ? "" : "Enter a valid email address.",

    phone: (value) =>
        validatePhone(value) ? "" : "Enter a valid phone number.",

    password: (value) =>
        validatePassword(value) ? "" : "Password must be at least 8 characters.",

    positiveNumber: (value) =>
        validatePositiveNumber(value) ? "" : "Enter a number greater than zero."
};
