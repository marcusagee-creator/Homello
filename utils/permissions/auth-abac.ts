import { Role } from "@/lib/graphql/graphql.schema";

export type User = { blockedBy?: string[]; roles: Role[]; id: string };

export const PROFESSIONAL_ROLES = [
  Role.Agent,
  Role.Lender,
  Role.Contractor,
  Role.Inspector,
] as const;

export const getPrimaryRole = (
  roles?: (Role | string | null)[] | null,
): Role | string | null => {
  return Array.isArray(roles) ? roles?.[0] ?? null : null;
};

export const isProfessional = (
  roles?: (Role | string | null)[] | null,
): boolean => {
  if (!Array.isArray(roles)) return false;
  return roles.some((role) =>
    (PROFESSIONAL_ROLES as readonly Role[]).includes(role as Role),
  );
};



type PermissionCheck<Key extends keyof Permissions> =
  | boolean
  | ((user: User, data: Permissions[Key]["dataType"]) => boolean);

type RolesWithPermissions = {
  [R in Role]: Partial<{
    [Key in keyof Permissions]: Partial<{
      [Action in Permissions[Key]["action"]]: PermissionCheck<Key>;
    }>;
  }>;
};

type Permissions = {
  [Role.Client]: {
    dataType: {
      userId: string;
    };
    action: "view" | "create" | "update";
  };
  [Role.Agent]: {
    dataType: {
      userId: string;
    };
    action: "view" | "create" | "update";
  };
  [Role.Lender]: {
    dataType: {
      userId: string;
    };
    action: "view" | "create" | "update";
  };
  [Role.Contractor]: {
    dataType: {
      userId: string;
    };
    action: "view" | "create" | "update";
  };
  [Role.Inspector]: {
    dataType: {
      userId: string;
    };
    action: "view" | "create" | "update";
  };
  PostProperty: {
    dataType: {
      userId: string;
    };
    action: "view" | "create" 
  };
  ProfessionalStatus: {
    dataType: {
      userId: string;
    };
    action: "view" | "update";
  };
  PreQualification: {
    dataType: {
      userId: string;
    };
    action: "view" | "update";
  };
  RatingsAndReviews: {
    dataType: {
      userId: string;
    };
    action: "view" | "create" | "update";
  };
  PersonalDetails: {
    dataType: {
      userId: string;
    };
    action: "view" | "update";
  };
  ContactDetails: {
    dataType: {
      userId: string;
    };
    action: "view" | "update";
  };
};

const COMMON_USER_PERMISSIONS = {
  PreQualification: {
    view: true,
    update: true,
  },
  PersonalDetails: {
    view: true,
    update: true,
  },
  ContactDetails: {
    view: true,
    update: true,
  },
  ProfessionalStatus: {
    view: true,
    update: true,
  },
  RatingsAndReviews: {
    view: true,
  },
  PostProperty: {
    create: true,
  },
} as const;

const roleSelfPermissions = (role: Role) => ({
  ...COMMON_USER_PERMISSIONS,
  [role]: {
    view: true,
    create: true,
    update: true,
  },
});

const ROLES = {
  [Role.Client]: roleSelfPermissions(Role.Client),
  [Role.Agent]: roleSelfPermissions(Role.Agent),
  [Role.Lender]: roleSelfPermissions(Role.Lender),
  [Role.Contractor]: roleSelfPermissions(Role.Contractor),
  [Role.Inspector]: roleSelfPermissions(Role.Inspector),
} as const as RolesWithPermissions;

export function hasPermission<Resource extends keyof Permissions>(
  user: User,
  resource: Resource,
  action: Permissions[Resource]["action"],
  data?: Permissions[Resource]["dataType"],
) {
  return user?.roles?.some((role) => {
    // Check if the role exists in ROLES
    if (!(role in ROLES)) return false;

    // Check if the resource exists for this role
    const resourcePermissions = ROLES[role as keyof typeof ROLES][resource];
    if (!resourcePermissions) return false;

    // Check if the action exists for this resource
    const permission = resourcePermissions[action];
    if (permission == null) return false;

    if (typeof permission === "boolean") return permission;
    return (
      data != null &&
      (
        permission as (
          user: User,
          data: Permissions[Resource]["dataType"],
        ) => boolean
      )(user, data)
    );
  });
}
