import asyncio
import os
import sys

# Add backend directory to sys.path so we can import src
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__))))

from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
from src.core.config import settings
from src.core.database import Base
# Import models to ensure they are registered with Base
from src.auth.models import *
from src.cases.models import *
from src.documents.models import *
from src.library.models import LibraryItem, LibraryCategory, LegalStatus

# Ensure engine is created
engine = create_async_engine(settings.DATABASE_URL, future=True)
async_session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

async def seed_library():
    async with engine.begin() as conn:
        # Create tables if they don't exist
        await conn.run_sync(Base.metadata.create_all)

    async with async_session() as session:
        # Check if already seeded
        from sqlalchemy import select
        result = await session.execute(select(LibraryItem).limit(1))
        if result.scalar_one_or_none():
            print("Library already seeded. Skipping.")
            return

        print("Seeding Library...")

        items = [
            LibraryItem(
                title="Article 311 of the Constitution of India",
                category=LibraryCategory.CONSTITUTION,
                sub_category="Part XIV - Services Under the Union and the States",
                authoritative_text=(
                    "(1) No person who is a member of a civil service of the Union or an all-India service or a civil service of a State or holds a civil post under the Union or a State shall be dismissed or removed by an authority subordinate to that by which he was appointed.\n\n"
                    "(2) No such person as aforesaid shall be dismissed or removed or reduced in rank except after an inquiry in which he has been informed of the charges against him and given a reasonable opportunity of being heard in respect of those charges:\n"
                    "Provided that where it is proposed after such inquiry, to impose upon him any such penalty, such penalty may be imposed on the basis of the evidence adduced during such inquiry and it shall not be necessary to give such person any opportunity of making representation on the penalty proposed:\n"
                    "Provided further that this clause shall not apply—\n"
                    "(a) where a person is dismissed or removed or reduced in rank on the ground of conduct which has led to his conviction on a criminal charge; or\n"
                    "(b) where the authority empowered to dismiss or remove a person or to reduce him in rank is satisfied that for some reason, to be recorded by that authority in writing, it is not reasonably practicable to hold such inquiry; or\n"
                    "(c) where the President or the Governor, as the case may be, is satisfied that in the interest of the security of the State, it is not expedient to hold such inquiry.\n\n"
                    "(3) If, in respect of any such person as aforesaid, a question arises whether it is reasonably practicable to hold such inquiry as is referred to in clause (2), the decision thereon of the authority empowered to dismiss or remove such person or to reduce him in rank shall be final."
                ),
                ai_explanation="A government employee cannot be fired by an authority lower in rank than the one who appointed them. Additionally, they cannot be dismissed, removed, or demoted without a proper departmental inquiry where they are informed of the charges and given a chance to defend themselves. Exceptions exist for criminal convictions, impracticability, or state security.",
                status=LegalStatus.CURRENT,
                metadata_json={
                    "article_number": "311",
                    "when_applicable": "Applicable in all departmental proceedings leading to major penalties (Dismissal, Removal, Reduction in Rank)."
                }
            ),
            LibraryItem(
                title="Article 14 of the Constitution of India",
                category=LibraryCategory.CONSTITUTION,
                sub_category="Part III - Fundamental Rights",
                authoritative_text="The State shall not deny to any person equality before the law or the equal protection of the laws within the territory of India.",
                ai_explanation="Guarantees equality before the law and equal protection of the laws. It prevents arbitrary state action and ensures that equals are treated equally. In service matters, it prevents arbitrary transfers, promotions, or disciplinary actions.",
                status=LegalStatus.CURRENT,
                metadata_json={"article_number": "14"}
            ),
            LibraryItem(
                title="U.P. Government Servant (Discipline and Appeal) Rules, 1999 - Rule 7",
                category=LibraryCategory.RULE,
                sub_category="Disciplinary Proceedings",
                authoritative_text=(
                    "Procedure for imposing major penalties. Whenever the disciplinary authority is of the opinion that there are grounds for inquiring into the truth of any imputation of misconduct or misbehaviour against a Government servant, it may itself inquire into, or appoint an authority to inquire into the truth thereof.\n\n"
                    "Provided that where there is a complaint of sexual harassment within the meaning of rule 3C of the Uttar Pradesh Government Servant Conduct Rules, 1956, the complaints Committee established in each department or Office for inquiring into such complaints, shall be deemed to be the inquiring authority appointed by the disciplinary authority for the purpose of these rules."
                ),
                ai_explanation="Mandates the exact procedure for conducting a departmental inquiry before imposing major penalties like dismissal or reduction in rank. It requires a formal charge sheet, an opportunity to reply, and a formal oral inquiry if requested.",
                status=LegalStatus.CURRENT,
                metadata_json={
                    "rule_number": "7",
                    "department": "Department of Personnel, U.P.",
                    "practical_examples": "If a charge sheet is served but no inquiry officer is appointed to examine witnesses, it's a fatal procedural flaw under Rule 7."
                }
            ),
            LibraryItem(
                title="Managing Director, ECIL, Hyderabad v. B. Karunakar",
                category=LibraryCategory.JUDGMENT,
                sub_category="Supreme Court of India",
                authoritative_text=(
                    "Whether the report of the Inquiry Officer is required to be furnished to the delinquent employee to enable him to make a representation... "
                    "We hold that when the Inquiry Officer is not the disciplinary authority, the delinquent employee has a right to receive a copy of the Inquiry Officer's report before the disciplinary authority arrives at its conclusions with regard to the guilt or innocence of the employee with regard to the charges levelled against him."
                ),
                ai_explanation="A landmark judgment establishing that an employee has the right to receive a copy of the inquiry report and make a representation against it before the disciplinary authority imposes any penalty. Failure to do so violates the principles of natural justice and Article 311(2).",
                status=LegalStatus.CURRENT,
                metadata_json={
                    "court": "Supreme Court of India",
                    "judge": "K. Ramaswamy, B.P. Jeevan Reddy",
                    "citation": "(1993) 4 SCC 727",
                    "facts": "The core issue was whether the report of the Inquiry Officer must be furnished to the delinquent employee before the disciplinary authority passes the final order.",
                    "ratio_decidendi": "The right to represent against the findings of the Inquiry Officer is an integral part of the reasonable opportunity of being heard.",
                    "held": "Yes. The inquiry report must be supplied to the employee."
                }
            ),
            LibraryItem(
                title="Union of India v. Tulsiram Patel",
                category=LibraryCategory.JUDGMENT,
                sub_category="Supreme Court of India",
                authoritative_text=(
                    "The second proviso to Article 311(2) expressly exempts the holding of an inquiry where a person is dismissed or removed or reduced in rank on the ground of conduct which has led to his conviction on a criminal charge... "
                    "The principles of natural justice are not embodied rules. What particular rule of natural justice should apply to a given case must depend to a great extent on the facts and circumstances of that case, the framework of the law under which the inquiry is held and the constitution of the Tribunal or body of persons appointed for that purpose."
                ),
                ai_explanation="Clarified the scope and application of the exceptions to Article 311(2), specifically when an inquiry can be dispensed with. It established that natural justice principles are not absolute and can be excluded by explicit constitutional provisions like the second proviso to Article 311(2).",
                status=LegalStatus.CURRENT,
                metadata_json={
                    "court": "Supreme Court of India",
                    "citation": "(1985) 3 SCC 398",
                    "ratio_decidendi": "Article 311(2) second proviso is an explicit constitutional exception to the rule of natural justice (audi alteram partem)."
                }
            ),
            LibraryItem(
                title="Rule 4 - Suspension (UP CCA Rules, 1999)",
                category=LibraryCategory.RULE,
                sub_category="Disciplinary Proceedings",
                authoritative_text=(
                    "(1) A Government servant against whose conduct an inquiry is contemplated, or is proceeding may be placed under suspension pending the conclusion of the inquiry in the discretion of the Appointing Authority:\n"
                    "Provided that suspension should not be resorted to unless the allegations against the Government servant are so serious that in the event of their being established may ordinarily warrant major penalty.\n\n"
                    "(2) A Government servant in respect of, or against whom an investigation, inquiry or trial relating to a criminal charge is pending may at the discretion of the Appointing Authority under whom he is serving be placed under suspension until the termination of all proceedings relating to that charge, if the charge is connected with his position as a Government servant or is likely to embarrass him in the discharge of his duties or involves moral turpitude."
                ),
                ai_explanation="Govern the circumstances under which a UP government employee can be suspended. It explicitly states that suspension is only warranted if the charges are serious enough to potentially result in a major penalty. It is not meant to be a punishment in itself.",
                status=LegalStatus.CURRENT,
                metadata_json={
                    "rule_number": "4",
                    "department": "Department of Personnel, U.P."
                }
            )
        ]

        session.add_all(items)
        await session.commit()
        print(f"Successfully seeded {len(items)} highly accurate library items.")

if __name__ == "__main__":
    asyncio.run(seed_library())
