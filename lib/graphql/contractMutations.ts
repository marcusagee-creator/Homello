import { gql } from "@apollo/client";

export class contractMutations {
  static readonly markPropertyUnderContract = gql`
    mutation MarkPropertyUnderContract($input: MarkPropertyUnderContractInput!) {
      markPropertyUnderContract(input: $input) {
        id
        status
        propertyId
      }
    }
  `;

  static readonly retryContractExtraction = gql`
    mutation RetryContractExtraction($contractId: String!) {
      retryContractExtraction(contractId: $contractId) {
        id
        status
      }
    }
  `;

  static readonly updateContractDates = gql`
    mutation UpdateContractDates($contractId: String!, $input: UpdateContractDatesInput!) {
      updateContractDates(contractId: $contractId, input: $input) {
        id
        status
        milestones {
          key
          dueDate
          discrepancyFlag
          derivation
          sourceSnippet
          sourcePage
        }
        parties {
          role
          otherRoleLabel
          name
          email
          phone
          sourceClause
        }
        notifyUserIds
        confirmation {
          needsReconfirm
          highStakes {
            financing {
              confirmedAt
              confirmedBy
              dueDate
            }
            closing {
              confirmedAt
              confirmedBy
              dueDate
            }
          }
          edits {
            at
            field
            extractedValue
            correctedValue
            userId
          }
        }
      }
    }
  `;

  static readonly confirmHighStakesDate = gql`
    mutation ConfirmHighStakesDate($contractId: String!, $key: String!) {
      confirmHighStakesDate(contractId: $contractId, key: $key) {
        id
        status
        confirmation {
          needsReconfirm
          highStakes {
            financing {
              confirmedAt
              confirmedBy
              dueDate
            }
            closing {
              confirmedAt
              confirmedBy
              dueDate
            }
          }
        }
      }
    }
  `;

  static readonly confirmContractDates = gql`
    mutation ConfirmContractDates($contractId: String!) {
      confirmContractDates(contractId: $contractId) {
        id
        status
        confirmedBy
        confirmedAt
        confirmation {
          documentHash
          confirmedBy
          confirmedAt
          needsReconfirm
          highStakes {
            financing {
              confirmedAt
              confirmedBy
              dueDate
            }
            closing {
              confirmedAt
              confirmedBy
              dueDate
            }
          }
        }
      }
    }
  `;

  static readonly updateMilestoneStatus = gql`
    mutation UpdateMilestoneStatus($contractId: String!, $input: UpdateMilestoneStatusInput!) {
      updateMilestoneStatus(contractId: $contractId, input: $input) {
        id
        milestones {
          key
          status
          actualCompletionDate
          isCompressed
          isBreached
          dueDate
          derivation
        }
      }
    }
  `;

  static readonly cancelContract = gql`
    mutation CancelContract($contractId: String!, $reason: String) {
      cancelContract(contractId: $contractId, reason: $reason) {
        id
        status
        cancelledBy
        cancelledAt
        cancellationReason
      }
    }
  `;
}
