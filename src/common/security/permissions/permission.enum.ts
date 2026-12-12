export enum Permission {
    WORLD_READ = 'world:read',
    WORLD_UPDATE = 'world:update',
    WORLD_DELETE = 'world:delete',

    MEMBER_READ = 'member:read',
    MEMBER_INVITE = 'member:invite',
    MEMBER_UPDATE = 'member:update',
    MEMBER_REMOVE = 'member:remove',

    INSTITUTION_READ = 'institution:read',
    INSTITUTION_CREATE = 'institution:create',
    INSTITUTION_UPDATE = 'institution:update',

    SIMULATION_READ = 'simulation:read',
    SIMULATION_CONTROL = 'simulation:control',
}