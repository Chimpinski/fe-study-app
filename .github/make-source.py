#!/usr/bin/env python3
"""Builds source.json: one Flarestore / AltStore-format source listing FE Volt and Weekly Focus Tracker.

    python3 .github/make-source.py source.json

For every GitHub release of each app that has an .ipa attached, it reads the version, build number, bundle ID and
minimum iOS version from the IPA's own Info.plist (so the source always matches what's inside the file), and lists
it newest first. IPAs already in the old source.json aren't downloaded again. Only the standard library is used.
Set GH_TOKEN to raise GitHub's API rate limit (the workflow does). Run by .github/workflows/source.yml.
"""
import json, os, plistlib, re, sys, tempfile, urllib.request, zipfile

PAGES = "https://chimpinski.github.io/fe-study-app/"
SOURCE = {
    "name": "Ali's Apps",
    "identifier": "io.github.chimpinski.apps",
    "subtitle": "FE Volt and Weekly Focus Tracker",
    "description": "Ali's own iPhone apps, built from their GitHub repos. New releases show up here automatically.",
    "iconURL": PAGES + "icons/icon-512.png",
    "website": "https://github.com/Chimpinski",
    "tintColor": "#2f6bff",
}
APPS = [
    {
        "repo": "Chimpinski/fe-study-app",
        "name": "FE Volt",
        "developerName": "Ali",
        "subtitle": "Duolingo-style FE Electrical practice",
        "localizedDescription": "Bite-size lessons, streaks and practice exams for the FE Electrical and Computer exam. "
                                "Volt sends study reminders, and roasts or begs when you skip a day.",
        "iconURL": PAGES + "icons/icon-512.png",
        "tintColor": "#2f6bff",
        "category": "other",
    },
    {
        "repo": "Chimpinski/Weekly-Focus-Tracker",
        "name": "Weekly Focus Tracker",
        "developerName": "Ali",
        "subtitle": "Track focus time against weekly goals",
        "localizedDescription": "A weekly time tracker for the objectives you care about, measured against weekly or daily goals.",
        "iconURL": "https://raw.githubusercontent.com/Chimpinski/Weekly-Focus-Tracker/main/icon-512.png",
        "tintColor": "#101615",
        "category": "utilities",
    },
]
MAX_VERSIONS = 10  # newest releases listed per app
CATEGORIES = {"developer", "entertainment", "games", "lifestyle", "other", "photo-video", "social", "utilities"}


def get(url, accept="application/vnd.github+json"):
    req = urllib.request.Request(url, headers={"Accept": accept, "User-Agent": "app-source-builder"})
    tok = os.environ.get("GH_TOKEN") or os.environ.get("GITHUB_TOKEN")
    if tok and url.startswith("https://api.github.com/"):
        req.add_header("Authorization", "Bearer " + tok)
    with urllib.request.urlopen(req, timeout=120) as r:
        return r.read()


def ipa_info(url):
    """Download an IPA and read its Info.plist."""
    with tempfile.TemporaryDirectory() as d:
        path = os.path.join(d, "app.ipa")
        with open(path, "wb") as f:
            f.write(get(url, "application/octet-stream"))
        with zipfile.ZipFile(path) as z:
            name = next(n for n in z.namelist() if re.fullmatch(r"Payload/[^/]+\.app/Info\.plist", n))
            info = plistlib.loads(z.read(name))
    return {
        "bundleIdentifier": info.get("CFBundleIdentifier", ""),
        "version": str(info.get("CFBundleShortVersionString", "")),
        "buildVersion": str(info.get("CFBundleVersion", "")),
        "minOSVersion": str(info.get("MinimumOSVersion", "")),
        "privacy": {k: v for k, v in info.items() if k.startswith("NS") and k.endswith("UsageDescription")},
    }


def release_notes(body):
    body = (body or "").split("\n---\n")[0].strip()  # drop the install footer the build adds
    return body[:4000]


def build(old):
    old_versions = {}
    for a in (old or {}).get("apps", []):
        for v in a.get("versions", []):
            if v.get("downloadURL") and v.get("buildVersion"):
                old_versions[v["downloadURL"]] = (a.get("bundleIdentifier"), v)
    apps = []
    for cfg in APPS:
        rels = json.loads(get("https://api.github.com/repos/%s/releases?per_page=30" % cfg["repo"]))
        versions, bundle, privacy = [], None, {}
        for rel in rels:
            if rel.get("draft") or rel.get("prerelease"):
                continue
            ipa = next((x for x in rel.get("assets", []) if x["name"].lower().endswith(".ipa")), None)
            if not ipa:
                continue
            url = ipa["browser_download_url"]
            if url in old_versions:
                b, v = old_versions[url]
                v = dict(v, size=ipa["size"])
            else:
                info = ipa_info(url)
                b = info["bundleIdentifier"]
                privacy = privacy or info["privacy"]
                v = {"version": info["version"] or rel["tag_name"].lstrip("v"), "buildVersion": info["buildVersion"]}
                if info["minOSVersion"]:
                    v["minOSVersion"] = info["minOSVersion"]
            v.update({
                "date": (rel.get("published_at") or rel.get("created_at") or "")[:10],
                "localizedDescription": release_notes(rel.get("body")),
                "downloadURL": url,
                "size": ipa["size"],
            })
            bundle = bundle or b
            versions.append(v)
            if len(versions) >= MAX_VERSIONS:
                break
        if not versions:
            print("%s: no releases with an .ipa yet, left out" % cfg["name"])
            continue
        if not privacy:  # keep what an earlier run read
            privacy = next((a.get("appPermissions", {}).get("privacy", {}) for a in (old or {}).get("apps", [])
                            if a.get("bundleIdentifier") == bundle), {})
        latest = versions[0]
        app = {
            "name": cfg["name"],
            "bundleIdentifier": bundle,
            "developerName": cfg["developerName"],
            "subtitle": cfg["subtitle"],
            "localizedDescription": cfg["localizedDescription"],
            "iconURL": cfg["iconURL"],
            "tintColor": cfg["tintColor"],
            "category": cfg["category"] if cfg["category"] in CATEGORIES else "other",
            "versions": versions,
            "appPermissions": {"entitlements": [], "privacy": privacy},
            # Older-style fields, for apps that read only the latest version (ESign, Feather and others).
            "version": latest["version"],
            "versionDate": latest["date"],
            "versionDescription": latest["localizedDescription"],
            "downloadURL": latest["downloadURL"],
            "size": latest["size"],
        }
        print("%s %s: %d version(s), latest %s (build %s)" % (app["name"], bundle, len(versions), latest["version"], latest["buildVersion"]))
        apps.append(app)
    out = dict(SOURCE)
    out["featuredApps"] = [a["bundleIdentifier"] for a in apps]
    out["apps"] = apps
    out["news"] = []
    return out


def main():
    path = sys.argv[1] if len(sys.argv) > 1 else "source.json"
    old = None
    if os.path.exists(path):
        try:
            with open(path) as f:
                old = json.load(f)
        except ValueError:
            old = None
    src = build(old)
    if not src["apps"] and old and old.get("apps"):
        sys.exit("No apps found; keeping the old source.json")
    with open(path, "w") as f:
        json.dump(src, f, indent=2, ensure_ascii=False)
        f.write("\n")


if __name__ == "__main__":
    main()
