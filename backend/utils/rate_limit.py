class GeminiRateLimitError(Exception):
    def __init__(self, retry_after: int = 60):
        self.retry_after = retry_after
        super().__init__(f"Rate limit reached. Retry after {retry_after}s.")


class GeminiError(Exception):
    pass
