
import requests
import xml.etree.ElementTree as ET

from app.config import JOBICY_URLS


CONTENT_NS = "http://purl.org/rss/1.0/modules/content/"
JOBICY_NS = "https://jobicy.com"



def parse_jobs_xml():

    parsed_jobs = []
    seen_job_ids = set()
    feed_errors = []

    for url in JOBICY_URLS:

        try:
            response = requests.get(url, timeout=30)
            response.raise_for_status()

            root = ET.fromstring(response.content)
            items = root.findall("./channel/item")

            for item in items:

                job_data = {
                    "external_id": item.findtext("id"),
                    "title": item.findtext("title"),
                    "company": item.findtext(f"{{{JOBICY_NS}}}company"),
                    "location": item.findtext(f"{{{JOBICY_NS}}}location"),
                    "description": item.findtext(f"{{{CONTENT_NS}}}encoded"),
                    "job_url": item.findtext("link"),
                    "source": "jobicy",
                    "category": item.findtext(f"{{{JOBICY_NS}}}category")
                }

                external_id = job_data.get("external_id")

                if not external_id or external_id in seen_job_ids:
                    continue

                seen_job_ids.add(external_id)
                parsed_jobs.append(job_data)

        except requests.RequestException as error:
            feed_errors.append({
                "feed": url,
                "error": str(error)
            })

        except ET.ParseError as error:
            feed_errors.append({
                "feed": url,
                "error": f"Invalid XML: {str(error)}"
            })

    return {
        "jobs": parsed_jobs,
        "feed_errors": feed_errors
    }
