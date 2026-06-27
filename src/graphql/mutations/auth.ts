import { gql } from '@apollo/client';

export const LOGIN_MUTATION = gql`
    mutation Login($loginRequest: LoginRequest!) {
        login(loginRequest: $loginRequest) {
            token
            username
            email
        }
    }
`;

export const LOGOUT_MUTATION = gql`
    mutation Logout($token: String!) {
        logout(token: $token)
    }
`;