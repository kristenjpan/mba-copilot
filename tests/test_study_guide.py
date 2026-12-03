"""Tests for the study guide: what it searches, what the model reads, and what comes back."""

from __future__ import annotations

import asyncio
from typing import Any
from unittest import mock

import pytest
from fastapi import HTTPException

from serverless.backend import index as backend


def _chunk(doc: str, i: int, score: float = 0.9) -> dict[str, Any]:
    """A retrieved passage, shaped like query_similar's results."""
    return {
        "id": f"{doc}_chunk_{i}",
        "score": score,
        "text": f"passage {i} of {doc}",
        "filename": f"Strategy/{doc}.pdf",
        "document_id": doc,
        "metadata": {},
    }


def _build(
    similar: list[dict[str, Any]], **request: Any
) -> tuple[Any, mock.MagicMock, mock.MagicMock]:
    """Run the study guide endpoint over these passages; return the response and the mocks."""
    query = mock.MagicMock(return_value=similar)
    answer = mock.MagicMock(side_effect=lambda task, **_: f"notes for: {task[:12]}")
    with (
        mock.patch.object(backend, "generate_embedding", return_value=[0.0]),
        mock.patch.object(backend, "query_similar", query),
        mock.patch.object(backend, "generate_answer", answer),
    ):
        body = backend.StudyGuideRequest(
            folder=request.pop("folder", "Strategy"),
            document_ids=request.pop("document_ids", ["a", "b"]),
            **request,
        )
        response = asyncio.run(backend.study_guide(body))
    return response, query, answer


def test_the_guide_has_every_section_in_order():
    """Key terms, frameworks, formulas and discussion questions, under the folder's name."""
    response, _, _ = _build([_chunk("a", 0)])

    headings = [line for line in response.guide.splitlines() if line.startswith("#")]
    assert headings == [
        "# Study guide: Strategy",
        "## Key terms",
        "## Frameworks and models",
        "## Formulas and calculations",
        "## Likely discussion questions",
    ]


def test_each_section_searches_only_the_folders_documents():
    """One search per section, every one limited to the folder's document IDs."""
    _, query, _ = _build([_chunk("a", 0)], document_ids=["a", "b"])

    assert query.call_count == len(backend.STUDY_GUIDE_SECTIONS)
    assert all(call.kwargs["document_ids"] == ["a", "b"] for call in query.call_args_list)


def test_each_section_is_written_from_its_passages_with_the_guide_prompt():
    """The model gets the passages and the study guide rules, not the chat instructions."""
    _, _, answer = _build([_chunk("a", 0), _chunk("a", 1)])

    assert answer.call_count == len(backend.STUDY_GUIDE_SECTIONS)
    for call in answer.call_args_list:
        assert call.kwargs["system_prompt"] == backend.STUDY_GUIDE_SYSTEM_PROMPT
        assert [c["id"] for c in call.kwargs["excerpts"]] == ["a_chunk_0", "a_chunk_1"]


def test_sources_list_each_passage_once_even_when_sections_share_it():
    """The same passage found by several sections is listed once."""
    response, _, _ = _build([_chunk("a", 0), _chunk("b", 0)])

    assert [s["document_id"] for s in response.sources] == ["a", "b"]
    assert response.weak_matches is False


def test_weak_matches_are_flagged():
    """When no passage reaches the minimum relevance, the guide says so."""
    response, _, _ = _build([_chunk("a", 0, score=0.1)])

    assert response.weak_matches is True


def test_an_empty_folder_is_refused_with_a_clear_message():
    """No documents means nothing to read: say so rather than make something up."""
    with pytest.raises(HTTPException) as caught:
        asyncio.run(backend.study_guide(backend.StudyGuideRequest(folder="X", document_ids=[])))

    assert caught.value.status_code == 400
    assert "no documents" in caught.value.detail


def test_a_failure_returns_a_clean_message_not_a_traceback():
    """Whatever breaks, the student sees one plain sentence."""
    with (
        mock.patch.object(backend, "generate_embedding", side_effect=RuntimeError("secret key")),
        pytest.raises(HTTPException) as caught,
    ):
        asyncio.run(backend.study_guide(backend.StudyGuideRequest(folder="X", document_ids=["a"])))

    assert caught.value.status_code == 500
    assert caught.value.detail == "Failed to build the study guide."
