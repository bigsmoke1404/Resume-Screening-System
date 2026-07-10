"""
NLP Engine: Core singleton that loads and caches all NLP models.
Designed to be initialized once at application startup.
"""

import logging
import spacy
import numpy as np
from typing import List, Tuple
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sentence_transformers import SentenceTransformer

logger = logging.getLogger(__name__)


class NLPEngine:
    """
    Singleton NLP engine holding references to all loaded models.
    - spaCy for NER and POS tagging
    - Sentence Transformers for semantic embeddings
    - TF-IDF vectorizer for keyword matching
    """

    def __init__(self):
        logger.info("Loading spaCy en_core_web_sm...")
        self.nlp = spacy.load("en_core_web_sm")

        logger.info("Loading Sentence Transformer (all-MiniLM-L6-v2)...")
        self.sentence_model = SentenceTransformer("all-MiniLM-L6-v2")

        self.tfidf_vectorizer = TfidfVectorizer(
            stop_words="english",
            ngram_range=(1, 2),
            max_features=5000,
        )

        logger.info("NLPEngine initialized.")

    def get_entities(self, text: str) -> dict:
        """Extract named entities from text using spaCy."""
        doc = self.nlp(text)
        entities: dict = {
            "PERSON": [],
            "ORG": [],
            "GPE": [],
            "DATE": [],
            "EMAIL": [],
            "PHONE": [],
        }
        for ent in doc.ents:
            if ent.label_ in entities:
                entities[ent.label_].append(ent.text)
        return entities

    def get_sentence_embedding(self, text: str) -> np.ndarray:
        """Generate a dense semantic embedding for a piece of text."""
        return self.sentence_model.encode(text, normalize_embeddings=True)

    def semantic_similarity(self, text_a: str, text_b: str) -> float:
        """
        Compute cosine similarity between two texts using sentence embeddings.
        Returns a value between 0.0 and 1.0.
        """
        embeddings = self.sentence_model.encode(
            [text_a, text_b], normalize_embeddings=True
        )
        sim = float(np.dot(embeddings[0], embeddings[1]))
        return round(max(0.0, min(1.0, sim)), 4)

    def tfidf_similarity(self, text_a: str, text_b: str) -> float:
        """
        Compute TF-IDF cosine similarity between two texts.
        Useful for keyword/term overlap scoring.
        """
        try:
            matrix = self.tfidf_vectorizer.fit_transform([text_a, text_b])
            sim = cosine_similarity(matrix[0:1], matrix[1:2])[0][0]
            return round(float(sim), 4)
        except Exception:
            return 0.0

    def extract_keywords(self, text: str, top_n: int = 20) -> List[str]:
        """Extract top N meaningful keywords/noun phrases from text."""
        doc = self.nlp(text.lower())
        keywords = set()
        for chunk in doc.noun_chunks:
            if len(chunk.text.split()) <= 3 and len(chunk.text) > 2:
                keywords.add(chunk.text.strip())
        for token in doc:
            if token.pos_ in ("NOUN", "PROPN") and not token.is_stop and len(token.text) > 2:
                keywords.add(token.lemma_)
        return list(keywords)[:top_n]

    def keyword_overlap(self, required: List[str], candidate: str) -> Tuple[float, List[str], List[str]]:
        """
        Compute what percentage of required keywords appear in the candidate text.
        Returns (score, matched_keywords, missing_keywords).
        """
        candidate_lower = candidate.lower()
        matched = [kw for kw in required if kw.lower() in candidate_lower]
        missing = [kw for kw in required if kw.lower() not in candidate_lower]
        score = len(matched) / max(len(required), 1)
        return round(score, 4), matched, missing
