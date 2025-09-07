import React from "react";
import StakingDetails from "@/components/stakeDetails";
import StakingSteps from "@/components/stakeSteps";
import FAQSection from "@/components/Faqs";
import StakingWidget from "@/components/staking";

const Stake = () => {
    return (
        <>
            <StakingDetails/>
            <div className="my-8">
                <StakingWidget/>
            </div>
            <StakingSteps/>
            <FAQSection/>
        </>
    );
};

export default Stake;
