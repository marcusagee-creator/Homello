import { gql } from "@apollo/client";

export class contractQueries {
  static readonly contract = gql`
    query Contract($id: String!) {
      contract(id: $id) {
        id
        propertyId
        isMlsProperty
        buyerId
        buyerAgentId
        sellerId
        createdBy
        status
        document {
          url
          key
          mimeType
          originalFileName
          uploadedAt
        }
        contractTerms
        anchors {
          acceptanceDate
          acceptanceDateSource
          acceptanceSourcePage
          acceptanceSourceSnippet
          acceptanceConfidence
          closingDate
          closingDateSource
          closingSourcePage
          closingSourceSnippet
          closingConfidence
        }
        milestones {
          key
          label
          isHardDeadline
          dueDate
          computedDefaultDate
          explicitDate
          explicitSourceClause
          explicitConfidence
          sourcePage
          sourceSnippet
          extractedTerm {
            field
            count
            dayType
            cutoffTime
          }
          ruleApplied
          derivation
          discrepancyFlag
          discrepancyNote
          isCompressed
          isBreached
          bufferDays
          dependsOnActual
          status
          actualCompletionDate
          notes
          remindersSent {
            leadDays
            sentAt
          }
          changeHistory {
            at
            previousDueDate
            newDueDate
            reason
          }
        }
        extraction {
          model
          extractedAt
          thinkingSummary
          warnings
          failureReason
          termClaims {
            field
            count
            dayType
            cutoffTime
            page
            snippet
            confidence
          }
        }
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
          edits {
            at
            field
            extractedValue
            correctedValue
            userId
          }
        }
        confirmedBy
        confirmedAt
        cancelledBy
        cancelledAt
        cancellationReason
        persona {
          name
          badgeLabel
          avatarUrl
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
        createdAt
        updatedAt
      }
    }
  `;

  static readonly contractByProperty = gql`
    query ContractByProperty($propertyId: String!) {
      contractByProperty(propertyId: $propertyId) {
        id
        propertyId
        status
        confirmedAt
        createdAt
        anchors {
          acceptanceDate
          closingDate
        }
        milestones {
          key
          label
          dueDate
          status
          isCompressed
          isBreached
        }
        persona {
          name
          badgeLabel
          avatarUrl
        }
      }
    }
  `;

  static readonly myContracts = gql`
    query MyContracts {
      myContracts {
        id
        propertyId
        status
        createdAt
        updatedAt
      }
    }
  `;

  static readonly searchUsers = gql`
    query SearchUsers($search: String!, $page: Int!, $limit: Int!, $exactEmail: Boolean) {
      users(
        filter: {
          search: $search
          page: $page
          limit: $limit
          isAccountDeactivated: false
          exactEmail: $exactEmail
        }
      ) {
        data {
          id
          email
          firstName
          lastName
          profileImage {
            url
          }
        }
        total
        page
        limit
      }
    }
  `;

}
