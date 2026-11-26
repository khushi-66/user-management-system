export function ProfilePhoto({ profileUrl, username, size }) {

    const getInitials = (name) => {
        if (!name) return "";

        return name
            .trim()
            .split(/\s+/)
            .map(word => word[0])
            .join("")
            .toUpperCase();
    };

    const hasProfilePhoto =
        profileUrl &&
        profileUrl !== "null" &&
        profileUrl.trim() !== "";

    return (
        <div
            className="border border-1 border-secondary-subtle rounded-circle bg-secondary bg-opacity-75 text-light d-flex align-items-center justify-content-center overflow-hidden"
            style={{
                height: size || "clamp(55px, 8vw, 85px)",
                width: size || "clamp(55px, 8vw, 85px)",
                aspectRatio: "1 / 1",
                fontSize: size ? `calc(${size} * 0.4)` : "2rem"
            }}
        >

            {hasProfilePhoto ? (

                <img
                    src={profileUrl}
                    alt={username || "Profile"}
                    className="w-100 h-100 rounded-circle"
                    style={{ objectFit: "cover" }}
                />

            ) : (

                getInitials(username)

            )}

        </div>
    );
}