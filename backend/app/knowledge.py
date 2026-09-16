"""
Static, offline-safe reference docs for every supported label.

These are what /knowledge-docs serves, and what the frontend falls back to
(via its own local cache) when the LLM-backed /advisory-chat is unreachable
— e.g. no internet. They're deliberately short, plain-language, and
farmer-facing: no jargon, no hedging, practical steps.

Bump KNOWLEDGE_VERSION whenever DOCS changes, so cached clients know to
re-download. updated_at is just informational.
"""

KNOWLEDGE_VERSION = 1
KNOWLEDGE_UPDATED_AT = "2026-09-15"

DOCS: dict[str, str] = {
    "Maize-healthy-leaf": (
        "This maize leaf looks healthy. No signs of streak virus or lethal "
        "necrosis were found.\n\n"
        "**Keep it that way:**\n"
        "- Keep checking your plants every week, especially the newest leaves.\n"
        "- Control leafhoppers and aphids early — they're what carry the "
        "viruses that cause maize disease.\n"
        "- Remove and destroy any nearby plant that does look diseased, "
        "rather than leaving it in the field.\n"
        "- Use certified, disease-free seed next season if you can get it."
    ),
    "Maize-streak-virus-leaf": (
        "This looks like **maize streak virus**, spread by tiny insects "
        "called leafhoppers, not by touching plants or tools.\n\n"
        "**What you'll see:** thin yellow or white stripes running along "
        "the leaf veins, and plants that stay small and produce little or "
        "no cob.\n\n"
        "**What to do:**\n"
        "- Pull up and destroy badly affected plants so leafhoppers have "
        "fewer plants to spread the virus from.\n"
        "- Control leafhoppers with an approved insecticide, especially "
        "early in the season when young plants are most vulnerable.\n"
        "- Plant a streak-tolerant maize variety next time if one is "
        "available in your area.\n"
        "- Plant early and together with neighboring farms — this shortens "
        "the window when leafhoppers can spread it between fields.\n\n"
        "**Harvest:** grain from lightly affected plants is safe to eat; "
        "badly stunted plants simply won't produce much to harvest."
    ),
    "Maize-lethal-necrosis-leaf": (
        "This looks like **maize lethal necrosis (MLN)**, a serious disease "
        "caused by two viruses working together, usually spread by aphids, "
        "thrips, and contaminated seed.\n\n"
        "**What you'll see:** yellowing that starts from the base of the "
        "leaf and moves upward, a dead-looking \"dead heart\" in young "
        "plants, and cobs that fail to fill properly.\n\n"
        "**What to do:**\n"
        "- Remove and burn or bury infected plants — don't compost them, "
        "and don't leave the residue in the field.\n"
        "- Control aphids and thrips, since they spread the viruses between "
        "plants.\n"
        "- Rotate away from maize for at least one season on badly affected "
        "land.\n"
        "- Use certified MLN-free seed — this disease is often introduced "
        "through infected seed.\n"
        "- Avoid planting maize right next to a badly affected field.\n\n"
        "**Harvest:** cobs from badly infected plants are usually poor "
        "quality or empty; don't save seed from affected plants for next "
        "season."
    ),
    "Bean-healthy-leaf": (
        "This bean leaf looks healthy. No signs of rust or anthracnose "
        "were found.\n\n"
        "**Keep it that way:**\n"
        "- Space plants well so air moves between them — most bean "
        "diseases spread faster in damp, crowded conditions.\n"
        "- Avoid working in the field when leaves are wet, since that's "
        "when fungal spores spread most easily.\n"
        "- Rotate beans with a non-legume crop each season.\n"
        "- Use certified, disease-free seed if it's available to you."
    ),
    "Bean-anthra-leaf": (
        "This looks like **bean anthracnose**, a fungal disease that "
        "spreads through infected seed, splashing rain, and touching wet "
        "leaves.\n\n"
        "**What you'll see:** dark, sunken spots on leaves, stems, and "
        "pods, often with a pinkish center in damp weather.\n\n"
        "**What to do:**\n"
        "- Remove and destroy badly affected plants and pods rather than "
        "leaving them in the field.\n"
        "- Avoid working among wet plants — you can spread the spores on "
        "your hands, clothes, and tools.\n"
        "- Apply a recommended fungicide early if the disease is spreading "
        "fast, following the label instructions.\n"
        "- Don't save seed from an infected crop — next season's plants "
        "will start out infected too.\n"
        "- Rotate away from beans for 2 seasons on badly affected land.\n\n"
        "**Harvest:** pods with only a few small spots can be eaten after "
        "washing and trimming the marked areas; discard pods that are "
        "badly sunken or rotting."
    ),
    "Bean-rust-leaf": (
        "This looks like **bean rust**, a fungal disease that spreads by "
        "windblown spores, especially in humid weather.\n\n"
        "**What you'll see:** small, reddish-brown powdery spots on the "
        "underside of leaves, which can turn leaves yellow and make them "
        "drop early.\n\n"
        "**What to do:**\n"
        "- Remove badly affected leaves where practical, to reduce spores "
        "spreading further.\n"
        "- Improve airflow around plants — wider spacing and clearing weeds "
        "helps leaves dry faster.\n"
        "- Apply a recommended fungicide if the infection is spreading "
        "quickly across the field.\n"
        "- Rotate beans out of that plot next season, and avoid planting "
        "new beans right next to an infected field.\n\n"
        "**Harvest:** rust affects leaves, not the beans themselves — pods "
        "from an infected plant are still safe to eat, though yield may be "
        "lower if the infection was severe."
    ),
}


def get_doc(label: str) -> str | None:
    return DOCS.get(label)
