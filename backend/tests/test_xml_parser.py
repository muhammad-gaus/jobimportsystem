import app.services.xml_parser as xml_parser

#first automated test
def test_parse_jobs_xml_extracts_job_fields(monkeypatch):

    sample_xml = b"""
    <rss>
        <channel>
            <item>
                <id>TEST-001</id>
                <title>Python Developer</title>
                <link>https://example.com/job/1</link>
                <jobicy:company xmlns:jobicy="https://jobicy.com">ABC Technologies</jobicy:company>
                <jobicy:location xmlns:jobicy="https://jobicy.com">Remote</jobicy:location>
                <jobicy:category xmlns:jobicy="https://jobicy.com">Software Development</jobicy:category>
                <content:encoded xmlns:content="http://purl.org/rss/1.0/modules/content/">
                    Job description here
                </content:encoded>
            </item>
        </channel>
    </rss>
    """

    class FakeResponse:
        content = sample_xml

        def raise_for_status(self):
            pass

    def fake_get(url, timeout):
        return FakeResponse()

    monkeypatch.setattr(xml_parser.requests, "get", fake_get)
    monkeypatch.setattr(xml_parser, "JOBICY_URLS", ["https://test-feed.example/jobs.xml"])

    result = xml_parser.parse_jobs_xml()

    assert len(result["jobs"]) == 1
    assert result["jobs"][0]["external_id"] == "TEST-001"
    assert result["jobs"][0]["title"] == "Python Developer"
    assert result["jobs"][0]["company"] == "ABC Technologies"
    assert result["jobs"][0]["location"] == "Remote"
    assert result["jobs"][0]["job_url"] == "https://example.com/job/1"
    assert result["feed_errors"] == []

# Duplicate 
def test_parse_jobs_xml_removes_duplicate_jobs(monkeypatch):

    sample_xml = b"""
    <rss>
        <channel>
            <item>
                <id>JOB-001</id>
                <title>Python Developer</title>
            </item>
            <item>
                <id>JOB-001</id>
                <title>Python Developer</title>
            </item>
        </channel>
    </rss>
    """

    class FakeResponse:
        content = sample_xml

        def raise_for_status(self):
            pass

    def fake_get(url, timeout):
        return FakeResponse()

    monkeypatch.setattr(xml_parser.requests, "get", fake_get)
    monkeypatch.setattr(
        xml_parser,
        "JOBICY_URLS",
        ["https://feed1.example/jobs.xml", "https://feed2.example/jobs.xml"]
    )

    result = xml_parser.parse_jobs_xml()

    assert len(result["jobs"]) == 1
    assert result["jobs"][0]["external_id"] == "JOB-001"
    assert result["feed_errors"] == []

#Third test: Invalid XML handling
def test_parse_jobs_xml_handles_invalid_xml(monkeypatch):

    class FakeResponse:
        content = b"<rss><channel><item>"

        def raise_for_status(self):
            pass

    def fake_get(url, timeout):
        return FakeResponse()

    monkeypatch.setattr(xml_parser.requests, "get", fake_get)
    monkeypatch.setattr(
        xml_parser,
        "JOBICY_URLS",
        ["https://test-feed.example/jobs.xml"]
    )

    result = xml_parser.parse_jobs_xml()

    assert result["jobs"] == []
    assert len(result["feed_errors"]) == 1
    assert result["feed_errors"][0]["feed"] == "https://test-feed.example/jobs.xml"
    assert "Invalid XML" in result["feed_errors"][0]["error"]

#Fourth test: Failed HTTP request
def test_parse_jobs_xml_handles_request_error(monkeypatch):

    def fake_get(url, timeout):
        raise xml_parser.requests.ConnectionError("Connection failed")

    monkeypatch.setattr(xml_parser.requests, "get", fake_get)
    monkeypatch.setattr(
        xml_parser,
        "JOBICY_URLS",
        ["https://unavailable-feed.example/jobs.xml"]
    )

    result = xml_parser.parse_jobs_xml()

    assert result["jobs"] == []
    assert len(result["feed_errors"]) == 1
    assert result["feed_errors"][0]["feed"] == "https://unavailable-feed.example/jobs.xml"
    assert "Connection failed" in result["feed_errors"][0]["error"]