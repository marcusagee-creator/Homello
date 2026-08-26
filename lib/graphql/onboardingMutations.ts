import { gql } from "@apollo/client";
import { User } from "@/lib/graphql/graphql.schema";
import {
  USER_DETAILS_FRAGMENT,
  USER_FRAGMENT,
} from "@/lib/graphql/fragments";

export { PropertyType, Role } from "@/lib/graphql/graphql.schema";

export type AuthResponse = {
  message: string;
  success: boolean;
  user?: User;
  __typename?: "AuthResponse";
};

export type SignUpData = {
  signUp: AuthResponse;
};

export class OnboardingMutations {
  static readonly signUpMutation = gql`
    mutation SignUp($input: CreateUserInput!) {
      signUp(input: $input) {
        message
        success
        user {
          ...UserFields
        }
      }
    }
    ${USER_FRAGMENT}
  `;

  static readonly signInMutation = gql`
    mutation SignIn($input: SignInInput!) {
      signIn(input: $input) {
        accessToken
        refreshToken
        user {
          ...UserFields
        }
      }
    }
    ${USER_FRAGMENT}
  `;

  static readonly verifiyOtpMutation = gql`
    mutation VerifyEmailOtp($input: VerifyOtpInput!) {
      verifyEmailOtp(input: $input) {
        success
        message
        accessToken
      }
    }
  `;

  static readonly resendOtpMutation = gql`
    mutation ResendOtp($email: String!) {
      resendOtp(email: $email) {
        success
        message
      }
    }
  `;

  static readonly sendPhoneOtpMutation = gql`
    mutation SendPhoneOtp($input: SendPhoneOtpInput!) {
      sendPhoneOtp(input: $input) {
        success
        message
      }
    }
  `;
  static readonly reRendPhoneOtpMutation = gql`
    mutation ReSendPhoneOtp($userId: String!) {
      resendPhoneOtp(userId: $userId) {
        success
        message
      }
    }
  `;

  static readonly verifyPhoneOtpMutation = gql`
    mutation VerifyPhoneOtp($input: VerifyPhoneOtpInput!) {
      verifyPhoneOtp(input: $input) {
        success
        message
        accessToken
        refreshToken
        user {
          ...UserFields
        }
      }
    }
    ${USER_FRAGMENT}
  `;

  static readonly forgotPasswordMutation = gql`
    mutation ForgotPassword($email: String!) {
      forgotPassword(email: $email) {
        success
        message
      }
    }
  `;

  static readonly resetPasswordMutation = gql`
    mutation ResetPassword($input: ResetPasswordInput!) {
      resetPassword(input: $input) {
        success
        message
      }
    }
  `;

  static readonly setPasswordMutation = gql`
    mutation SetPassword($input: SetPasswordInput!) {
      setPassword(input: $input) {
        success
        message
        user {
          ...UserFields
        }
      }
    }
    ${USER_FRAGMENT}
  `;

  static readonly updatePasswordMutation = gql`
    mutation UpdatePassword($input: UpdatePasswordInput!) {
      updatePassword(input: $input) {
        success
        message
        user {
          ...UserFields
        }
      }
    }
    ${USER_FRAGMENT}
  `;

  static readonly googleSignInMutation = gql`
    mutation GoogleSignIn($input: GoogleSignInInput!) {
      googleSignIn(input: $input) {
        accessToken
        refreshToken
        user {
          ...UserFields
        }
      }
    }
    ${USER_FRAGMENT}
  `;

  static readonly appleSignInMutation = gql`
    mutation AppleSignIn($input: AppleSignInInput!) {
      appleSignIn(input: $input) {
        accessToken
        refreshToken
        user {
          ...UserFields
        }
      }
    }
    ${USER_FRAGMENT}
  `;

  static readonly updateUserMutation = gql`
    mutation UpdateUser($userId: String!, $input: UpdateUserInput!) {
      updateUser(userId: $userId, input: $input) {
        ...UserFields
      }
    }
    ${USER_FRAGMENT}
  `;

  static readonly uploadProfileImageMutation = gql`
    mutation UploadProfileImage($userId: String!, $base64Image: String!) {
      uploadProfileImage(userId: $userId, base64Image: $base64Image) {
        ...UserFields
      }
    }
    ${USER_FRAGMENT}
  `;

  static readonly addSocialMediaProfileMutation = gql`
    mutation AddSocialMediaProfile($input: SocialMediaProfileInput!) {
      addSocialMediaProfile(input: $input) {
        ...UserDetailsFields
      }
    }
    ${USER_DETAILS_FRAGMENT}
  `;

  static readonly removeSocialMediaProfileMutation = gql`
    mutation RemoveSocialMediaProfile($platform: String!) {
      removeSocialMediaProfile(platform: $platform) {
        ...UserDetailsFields
      }
    }
    ${USER_DETAILS_FRAGMENT}
  `;

  static readonly updateSocialMediaProfileMutation = gql`
    mutation UpdateSocialMediaProfile(
      $platform: String!
      $input: SocialMediaProfileInput!
    ) {
      updateSocialMediaProfile(platform: $platform, input: $input) {
        ...UserDetailsFields
      }
    }
    ${USER_DETAILS_FRAGMENT}
  `;

  static readonly addFavoritePlaceMutation = gql`
    mutation AddFavoritePlace($input: FavoritePlaceInput!) {
      addFavoritePlace(input: $input) {
        ...UserDetailsFields
      }
    }
    ${USER_DETAILS_FRAGMENT}
  `;

  static readonly removeFavoritePlaceMutation = gql`
    mutation RemoveFavoritePlace($id: String!) {
      removeFavoritePlace(id: $id) {
        ...UserDetailsFields
      }
    }
    ${USER_DETAILS_FRAGMENT}
  `;

  /*
  static readonly saveFurniturePreviewMutation = gql`
    mutation SaveFurniturePreview($input: CreateFurniturePreviewInput!) {
      saveFurniturePreview(input: $input) {
        id
        propertyId
        originalFurnitureUrl
        processedFurnitureUrl
        transformationData {
          x
          y
          scale
          rotation
        }
      }
    }
  `;

  static readonly validateIndoorImageMutation = gql`
    mutation ValidateIndoorImage($imageBase64: String!) {
      validateIndoorImage(imageBase64: $imageBase64) {
        isValid
        sceneType
        message
      }
    }
  `;
  */

  static readonly removeUserMutation = gql`
    mutation RemoveUser($id: String!) {
      removeUser(id: $id) {
        id
        email
        firstName
        lastName
      }
    }
  `;

  static readonly togglePropertyBookmarkMutation = gql`
    mutation TogglePropertyBookmark($propertyId: String!) {
      togglePropertyBookmark(propertyId: $propertyId) {
        ...UserFields
      }
    }
    ${USER_FRAGMENT}
  `;

  static readonly updateNotificationPreferencesMutation = gql`
    mutation UpdateNotificationPreferences($preferences: [String]!) {
      updateNotificationPreferences(preferences: $preferences) {
        id
        notificationPreferences
      }
    }
  `;
}

export const onboardingMutations = new OnboardingMutations();

export const signUpMutation = OnboardingMutations.signUpMutation;
export const signInMutation = OnboardingMutations.signInMutation;
export const verifiyOtpMutation = OnboardingMutations.verifiyOtpMutation;
export const resendOtpMutation = OnboardingMutations.resendOtpMutation;
export const sendPhoneOtpMutation = OnboardingMutations.sendPhoneOtpMutation;
export const verifyPhoneOtpMutation = OnboardingMutations.verifyPhoneOtpMutation;
export const googleSignInMutation = OnboardingMutations.googleSignInMutation;
export const appleSignInMutation = OnboardingMutations.appleSignInMutation;
export const updateUserMutation = OnboardingMutations.updateUserMutation;
export const uploadProfileImageMutation =
  OnboardingMutations.uploadProfileImageMutation;
export const removeUserMutation = OnboardingMutations.removeUserMutation;
export const updateNotificationPreferencesMutation =
  OnboardingMutations.updateNotificationPreferencesMutation;
export const forgotPasswordMutation =
  OnboardingMutations.forgotPasswordMutation;
export const resetPasswordMutation = OnboardingMutations.resetPasswordMutation;
export const setPasswordMutation = OnboardingMutations.setPasswordMutation;
export const updatePasswordMutation = OnboardingMutations.updatePasswordMutation;
