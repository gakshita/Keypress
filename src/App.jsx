import { useMemo, useState } from "react";
import "./App.css";

const workspaceRoles = ["Admin", "Member", "Guest"];
const projectRoles = ["Project lead", "Editor", "Viewer"];

const initialMembers = [
    {
        id: 1,
        email: "maya@northstar.test",
        workspaceRole: "Admin",
        status: "Joined",
        projectRole: "Project lead"
    },
    {
        id: 2,
        email: "lee@northstar.test",
        workspaceRole: "Member",
        status: "Joined",
        projectRole: "Editor"
    }
];

function App() {
    const [members, setMembers] = useState(initialMembers);
    const [email, setEmail] = useState("");
    const [workspaceRole, setWorkspaceRole] = useState("Member");
    const [selectedMemberId, setSelectedMemberId] = useState(
        String(initialMembers[1].id)
    );
    const [projectRole, setProjectRole] = useState("Editor");
    const [message, setMessage] = useState("");

    const joinedMembers = useMemo(
        () => members.filter((member) => member.status === "Joined"),
        [members]
    );

    const pendingInvites = useMemo(
        () => members.filter((member) => member.status === "Invited"),
        [members]
    );

    const invitedEmails = useMemo(
        () => members.map((member) => member.email.toLowerCase()),
        [members]
    );

    const handleInviteSubmit = (event) => {
        event.preventDefault();

        const trimmedEmail = email.trim().toLowerCase();

        if (!trimmedEmail) {
            setMessage("Enter an email address before sending an invite.");
            return;
        }

        if (invitedEmails.includes(trimmedEmail)) {
            setMessage("This teammate already has workspace access or an invite.");
            return;
        }

        setMembers((currentMembers) => [
            ...currentMembers,
            {
                id: Date.now(),
                email: trimmedEmail,
                workspaceRole,
                status: "Invited",
                projectRole: ""
            }
        ]);
        setEmail("");
        setWorkspaceRole("Member");
        setMessage(`Invitation sent to ${trimmedEmail}.`);
    };

    const handleJoinWorkspace = (memberId) => {
        setMembers((currentMembers) =>
            currentMembers.map((member) =>
                member.id === memberId ? { ...member, status: "Joined" } : member
            )
        );
        setSelectedMemberId(String(memberId));
        setMessage("Workspace invite accepted. You can now assign a project role.");
    };

    const handleProjectRoleSubmit = (event) => {
        event.preventDefault();

        const memberId = Number(selectedMemberId);
        const selectedMember = joinedMembers.find((member) => member.id === memberId);

        if (!selectedMember) {
            setMessage("Select a teammate who has joined the workspace first.");
            return;
        }

        setMembers((currentMembers) =>
            currentMembers.map((member) =>
                member.id === memberId ? { ...member, projectRole } : member
            )
        );
        setMessage(`${selectedMember.email} is now a ${projectRole} on the project.`);
    };

    return (
        <main className="workspace-page">
            <section className="hero">
                <p className="eyebrow">Workspace Settings / Members</p>
                <h1>Invite your team</h1>
                <p>
                    Bring teammates into the workspace first, then grant access to the
                    projects where they will collaborate.
                </p>
            </section>

            <section className="content-grid" aria-label="Team invitation workflow">
                <article className="panel">
                    <div className="panel-heading">
                        <span className="step-badge">1</span>
                        <div>
                            <p className="eyebrow">Workspace members</p>
                            <h2>Add member</h2>
                        </div>
                    </div>
                    <p className="panel-copy">
                        Open your workspace menu, choose Settings, then use the Members
                        tab to invite teammates by email and choose their workspace role.
                    </p>

                    <form className="invite-form" onSubmit={handleInviteSubmit}>
                        <label>
                            Teammate email
                            <input
                                type="email"
                                value={email}
                                onChange={(event) => setEmail(event.target.value)}
                                placeholder="teammate@example.com"
                            />
                        </label>

                        <label>
                            Workspace role
                            <select
                                value={workspaceRole}
                                onChange={(event) => setWorkspaceRole(event.target.value)}
                            >
                                {workspaceRoles.map((role) => (
                                    <option key={role} value={role}>
                                        {role}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <button type="submit">Send email invite</button>
                    </form>

                    {message && <p className="status-message">{message}</p>}
                </article>

                <article className="panel">
                    <div className="panel-heading">
                        <span className="step-badge">2</span>
                        <div>
                            <p className="eyebrow">Project settings</p>
                            <h2>Assign project access</h2>
                        </div>
                    </div>
                    <p className="panel-copy">
                        Once a teammate joins the workspace, add them from the project
                        Members section and choose what they can do in this project.
                    </p>

                    <form className="invite-form" onSubmit={handleProjectRoleSubmit}>
                        <label>
                            Joined teammate
                            <select
                                value={selectedMemberId}
                                onChange={(event) => setSelectedMemberId(event.target.value)}
                            >
                                {joinedMembers.map((member) => (
                                    <option key={member.id} value={member.id}>
                                        {member.email}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label>
                            Project role
                            <select
                                value={projectRole}
                                onChange={(event) => setProjectRole(event.target.value)}
                            >
                                {projectRoles.map((role) => (
                                    <option key={role} value={role}>
                                        {role}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <button type="submit">Add to project</button>
                    </form>
                </article>
            </section>

            <section className="member-board" aria-label="Members and invitations">
                <div>
                    <p className="eyebrow">Current workspace</p>
                    <h2>Northstar workspace</h2>
                </div>

                <div className="member-list">
                    {members.map((member) => (
                        <article className="member-card" key={member.id}>
                            <div>
                                <h3>{member.email}</h3>
                                <p>
                                    {member.workspaceRole} /{" "}
                                    {member.projectRole || "No project role yet"}
                                </p>
                            </div>
                            <span
                                className={`member-status ${
                                    member.status === "Joined" ? "joined" : "invited"
                                }`}
                            >
                                {member.status}
                            </span>
                        </article>
                    ))}
                </div>

                {pendingInvites.length > 0 && (
                    <div className="pending-invites">
                        <h3>Pending email invites</h3>
                        {pendingInvites.map((member) => (
                            <button
                                key={member.id}
                                type="button"
                                onClick={() => handleJoinWorkspace(member.id)}
                            >
                                Mark {member.email} as joined
                            </button>
                        ))}
                    </div>
                )}
            </section>
        </main>
    );
}

export default App;
